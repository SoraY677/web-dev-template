import {gh} from '../utils/gh.js';

type Project = {number: number; title: string; url: string};

// 同名のProjectがあればそれを返す
const findProject = (owner: string, title: string) => {
  const json = gh(['project', 'list', '--owner', owner, '--limit', '100', '--format', 'json']);
  const {projects} = JSON.parse(json) as {projects: Project[]};
  return projects.find((p) => p.title === title);
};

// 最初から存在するデフォルトのViewの名前を変更する（GraphQLのみ対応）
const renameDefaultView = (owner: string, projectNumber: number, name: string, filter?: string) => {
  try {
    const json = gh([
      'api', 'graphql', '-f', 'o=' + owner, '-F', `n=${projectNumber}`,
      '-f', 'query=query($o:String!,$n:Int!){repositoryOwner(login:$o){... on ProjectV2Owner{projectV2(number:$n){views(first:1){nodes{id}}}}}}',
      '--jq', '.data.repositoryOwner.projectV2.views.nodes[0].id',
    ]);
    gh([
      'api', 'graphql', '-f', `v=${json.trim()}`, '-f', `n=${name}`,
      ...(filter === undefined ? [] : ['-f', `f=${filter}`]),
      '-f', `query=mutation($v:ID!,$n:String!${filter === undefined ? '' : ',$f:String'}){updateProjectV2View(input:{viewId:$v,name:$n${filter === undefined ? '' : ',filter:$f'}}){projectV2View{name}}}`,
    ]);
    console.log(`renamed default view: ${name}`);
  } catch {
    console.warn('failed to rename default view. rename it manually. continue...');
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

// Viewを追加する（ghコマンドにView作成がないためREST APIを使う）
const createView = (owner: string, projectNumber: number, name: string, layout: 'table' | 'board' | 'roadmap', filter?: string) => {
  try {
    const {type} = JSON.parse(gh(['api', `users/${owner}`])) as {type: string};
    // 組織と個人でパスが変わる
    const base = type === 'Organization' ? `orgs/${owner}` : `users/${owner}`;
    gh(['api', '-X', 'POST', `${base}/projectsV2/${projectNumber}/views`, '-f', `name=${name}`, '-f', `layout=${layout}`, ...(filter === undefined ? [] : ['-f', `filter=${filter}`])]);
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
    // ロードマップ作成前に日付フィールドを用意しておく
    createDateFields(owner, project.number, ['開始日', '期限']);
    // ラベル名はmain.tfのgithub_issue_labelsと揃える（カンマ区切りはOR）
    renameDefaultView(owner, project.number, '開発タスク', 'label:"⚙️開発","🎨デザイン"');
    createView(owner, project.number, 'ビジネスロードマップ', 'roadmap', 'label:"📊ビジネス"');
    createView(owner, project.number, '全体', 'table');
  }

  // 紐づけないとリポジトリのProjectsタブに出てこない
  try {
    gh(['project', 'link', String(project.number), '--owner', owner, '--repo', `${owner}/${repository}`], 'inherit');
    console.log(`linked to ${owner}/${repository}`);
  } catch {
    console.warn('link failed (already linked?). continue...');
  }
};
