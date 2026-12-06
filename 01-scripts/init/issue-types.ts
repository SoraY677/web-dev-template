import {gh} from '../utils/gh.js';

type IssueTypeColor = 'GRAY' | 'BLUE' | 'GREEN' | 'YELLOW' | 'ORANGE' | 'RED' | 'PINK' | 'PURPLE';

const ISSUE_TYPES: {name: string; color: IssueTypeColor}[] = [
  {name: '✨新機能', color: 'BLUE'},
  {name: '🦟バグ', color: 'RED'},
  {name: '🧰整備', color: 'PURPLE'},
];

type IssueType = {id: string; name: string; color: IssueTypeColor};

// 既存のIssue Typeを取得する（個人・組織どちらにも対応）
const listIssueTypes = (ownerId: string): IssueType[] => {
  const json = gh([
    'api', 'graphql', '-f', `o=${ownerId}`,
    '-f', 'query=query($o:ID!){node(id:$o){... on User{issueTypes(first:50){nodes{id name color}}}... on Organization{issueTypes(first:50){nodes{id name color}}}}}',
    '--jq', '.data.node.issueTypes.nodes',
  ]);
  return JSON.parse(json) as IssueType[];
};

// Issue Typeを初期化する（定義外の既存タイプは削除、足りないものは作成）。ghコマンドにないためGraphQLを使う
export const createIssueTypes = (owner: string) => {
  try {
    const ownerId = gh(['api', `users/${owner}`, '--jq', '.node_id']).trim();
    const existing = listIssueTypes(ownerId);

    // Task / Bug / Featureなどデフォルトのタイプを削除
    for (const {id, name} of existing.filter((t) => !ISSUE_TYPES.some((d) => d.name === t.name))) {
      gh([
        'api', 'graphql', '-f', `i=${id}`,
        '-f', 'query=mutation($i:ID!){deleteIssueType(input:{issueTypeId:$i}){clientMutationId}}',
      ]);
      console.log(`deleted issue type: ${name}`);
    }

    for (const {name, color} of ISSUE_TYPES) {
      const current = existing.find((t) => t.name === name);
      if (!current) {
        gh([
          'api', 'graphql', '-f', `o=${ownerId}`, '-f', `n=${name}`, '-f', `c=${color}`,
          '-f', 'query=mutation($o:ID!,$n:String!,$c:IssueTypeColor){createIssueType(input:{ownerId:$o,name:$n,color:$c,isEnabled:true}){issueType{name}}}',
        ]);
        console.log(`created issue type: ${name} (${color})`);
      } else if (current.color !== color) {
        gh([
          'api', 'graphql', '-f', `i=${current.id}`, '-f', `c=${color}`,
          '-f', 'query=mutation($i:ID!,$c:IssueTypeColor){updateIssueType(input:{issueTypeId:$i,color:$c}){clientMutationId}}',
        ]);
        console.log(`updated issue type color: ${name} (${color})`);
      }
    }
  } catch {
    console.warn('failed to initialize issue types. continue...');
  }
};
