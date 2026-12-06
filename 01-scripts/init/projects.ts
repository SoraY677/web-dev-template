import {gh} from '../utils/gh.js';

type Project = {number: number; title: string; url: string};

// 同名のProjectがあればそれを返す
const findProject = (owner: string, title: string) => {
  const json = gh(['project', 'list', '--owner', owner, '--limit', '100', '--format', 'json']);
  const {projects} = JSON.parse(json) as {projects: Project[]};
  return projects.find((p) => p.title === title);
};

// 最初から存在するデフォルトのViewの名前・レイアウト・フィルターを変更する（GraphQLのみ対応）
const configureDefaultView = (
  owner: string,
  projectNumber: number,
  view: {name: string; layout: 'TABLE_LAYOUT' | 'BOARD_LAYOUT' | 'ROADMAP_LAYOUT'; filter?: string},
) => {
  try {
    const id = gh([
      'api', 'graphql', '-f', `o=${owner}`, '-F', `n=${projectNumber}`,
      '-f', 'query=query($o:String!,$n:Int!){repositoryOwner(login:$o){... on ProjectV2Owner{projectV2(number:$n){views(first:1){nodes{id}}}}}}',
      '--jq', '.data.repositoryOwner.projectV2.views.nodes[0].id',
    ]).trim();
    gh([
      'api', 'graphql', '-f', `v=${id}`, '-f', `n=${view.name}`, '-f', `l=${view.layout}`,
      ...(view.filter === undefined ? [] : ['-f', `f=${view.filter}`]),
      '-f', `query=mutation($v:ID!,$n:String!,$l:ProjectV2ViewLayout${view.filter === undefined ? '' : ',$f:String'}){updateProjectV2View(input:{viewId:$v,name:$n,layout:$l${view.filter === undefined ? '' : ',filter:$f'}}){projectV2View{name}}}`,
    ]);
    console.log(`configured default view: ${view.name} (${view.layout})`);
  } catch {
    console.warn('failed to configure default view. set it manually. continue...');
  }
};

const STATUSES = [
  {name: 'バックログ', color: 'GRAY'},
  {name: 'タスク', color: 'BLUE'},
  {name: '着手中', color: 'GREEN'},
  {name: 'レビュー中', color: 'YELLOW'},
  {name: '完了', color: 'PURPLE'},
  {name: '中断', color: 'RED'},
];

// Statusフィールドの選択肢を置き換える（既存の選択肢は全て上書きされるため、新規作成直後に実行する）
const configureStatus = (owner: string, projectNumber: number) => {
  try {
    const fieldId = gh([
      'project', 'field-list', String(projectNumber), '--owner', owner, '--format', 'json',
      '--jq', '.fields[] | select(.name == "Status") | .id',
    ]).trim();
    const options = STATUSES.map((s) => `{name:"${s.name}",color:${s.color},description:""}`).join(',');
    gh([
      'api', 'graphql', '-f', `f=${fieldId}`,
      '-f', `query=mutation($f:ID!){updateProjectV2Field(input:{fieldId:$f,singleSelectOptions:[${options}]}){projectV2Field{... on ProjectV2SingleSelectField{name}}}}`,
    ]);
    console.log(`configured status: ${STATUSES.map((s) => s.name).join(' / ')}`);
  } catch {
    console.warn('failed to configure status. set it manually. continue...');
  }
};

// 日付フィールドを追加する（ロードマップの横軸に使う）
const createDateFields = (owner: string, projectNumber: number, names: string[]) => {
  for (const name of names) {
    try {
      gh(['project', 'field-create', String(projectNumber), '--owner', owner, '--name', name, '--data-type', 'DATE', '--format', 'json', '--jq', '.id']);
      console.log(`created field: ${name} (date)`);
    } catch {
      console.warn(`failed to create field: ${name}. create it manually. continue...`);
    }
  }
};

// Viewの表示フィールドを、名前の指定順に並べ替える
const orderVisibleFields = (owner: string, projectNumber: number, viewId: string, names: string[]) => {
  const fields = (JSON.parse(gh(['project', 'field-list', String(projectNumber), '--owner', owner, '--format', 'json'])) as {fields: {id: string; name: string}[]}).fields;
  const ids = names.flatMap((n) => fields.filter((f) => f.name === n).map((f) => f.id));
  gh([
    'api', 'graphql', '-f', `v=${viewId}`,
    ...ids.flatMap((id, i) => ['-f', `f${i}=${id}`]),
    '-f', `query=mutation($v:ID!${ids.map((_, i) => `,$f${i}:ID!`).join('')}){updateProjectV2View(input:{viewId:$v,configuration:{visibleFieldIds:[${ids.map((_, i) => `$f${i}`).join(',')}]}}){projectV2View{name}}}`,
  ]);
};

// Viewを追加する（ghコマンドにView作成がないためREST APIを使う）
const createView = (owner: string, projectNumber: number, name: string, layout: 'table' | 'board' | 'roadmap', filter?: string, visibleFields?: string[]) => {
  try {
    const {type} = JSON.parse(gh(['api', `users/${owner}`])) as {type: string};
    // 組織と個人でパスが変わる
    const base = type === 'Organization' ? `orgs/${owner}` : `users/${owner}`;
    // 表示フィールドは名前で指定し、IDに変換して渡す（Titleは常に表示される）
    const fieldIds = visibleFields === undefined
      ? []
      : (JSON.parse(gh(['api', `${base}/projectsV2/${projectNumber}/fields`])) as {id: number; name: string}[])
        .filter((f) => visibleFields.includes(f.name))
        // 指定した並び順を保つ
        .sort((a, b) => visibleFields.indexOf(a.name) - visibleFields.indexOf(b.name))
        .map((f) => f.id);
    const created = JSON.parse(gh([
      'api', '-X', 'POST', `${base}/projectsV2/${projectNumber}/views`, '-f', `name=${name}`, '-f', `layout=${layout}`,
      ...(filter === undefined ? [] : ['-f', `filter=${filter}`]),
      ...fieldIds.flatMap((id) => ['-F', `visible_fields[]=${id}`]),
    ])) as {node_id: string};
    // 作成APIでは並び順が反映されないため、GraphQLで指定順に並べ直す
    if (visibleFields !== undefined) {
      orderVisibleFields(owner, projectNumber, created.node_id, visibleFields);
    }
    console.log(`created view: ${name} (${layout})`);
  } catch {
    console.warn(`failed to create view: ${name}. create it manually. continue...`);
  }
};

// Projectを作成し、リポジトリに紐づける（同名のProjectがあれば作成はスキップ）
export const createProject = (owner: string, repository: string) => {
  const title = `[KANBAN] ${repository}`;

  let project = findProject(owner, title);
  if (project) {
    console.log(`project already exists. skip create: ${project.url}`);
  } else {
    const json = gh(['project', 'create', '--owner', owner, '--title', title, '--format', 'json']);
    project = JSON.parse(json) as Project;
    console.log(`created: ${project.url}`);
    // 重複を避けるため、新規作成時のみViewを追加する
    configureStatus(owner, project.number);
    // ロードマップ作成前に日付フィールドを用意しておく
    createDateFields(owner, project.number, ['開始日', '期限']);
    // ラベル名はmain.tfのgithub_issue_labelsと揃える（カンマ区切りはOR）
    configureDefaultView(owner, project.number, {name: '開発タスク', layout: 'BOARD_LAYOUT', filter: 'is:open label:"⚙️開発","🎨デザイン"'});
    createView(owner, project.number, 'ビジネスロードマップ', 'roadmap', 'is:open label:"📊ビジネス"');
    createView(owner, project.number, '全体', 'table', undefined, ['Labels', 'Status', '開始日', '期限', 'Assignees']);
  }

  // 紐づけないとリポジトリのProjectsタブに出てこない
  try {
    gh(['project', 'link', String(project.number), '--owner', owner, '--repo', `${owner}/${repository}`], 'inherit');
    console.log(`linked to ${owner}/${repository}`);
  } catch {
    console.warn('link failed (already linked?). continue...');
  }
};
