import fs from "node:fs";

const USER = "rhundal";
const LIMIT = 10;

async function gql(query, variables) {
  const res = await fetch("https://leetcode.com/graphql", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Referer: "https://leetcode.com",
      "User-Agent": "Mozilla/5.0",
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`LeetCode returned ${res.status}`);
  return (await res.json()).data;
}

// Recent accepted submissions
const { recentAcSubmissionList: list } = await gql(
  `query($u:String!,$l:Int){recentAcSubmissionList(username:$u,limit:$l){title titleSlug timestamp}}`,
  { u: USER, l: LIMIT }
);

// Global rank
const { matchedUser } = await gql(
  `query($u:String!){matchedUser(username:$u){profile{ranking}}}`,
  { u: USER }
);
const rank = matchedUser?.profile?.ranking;

// Difficulty per unique problem
const slugs = [...new Set(list.map((s) => s.titleSlug))];
const difficulty = {};
for (const slug of slugs) {
  try {
    const d = await gql(
      `query($s:String!){question(titleSlug:$s){difficulty}}`,
      { s: slug }
    );
    difficulty[slug] = d.question?.difficulty ?? "?";
  } catch {
    difficulty[slug] = "?";
  }
}

const icon = { Easy: "🟢", Medium: "🟡", Hard: "🔴" };

const rows = list.map((s) => {
  const date = new Date(s.timestamp * 1000).toISOString().slice(0, 10);
  const diff = difficulty[s.titleSlug];
  return `| ${date} | [${s.title}](https://leetcode.com/problems/${s.titleSlug}/) | ${icon[diff] ?? ""} ${diff} |`;
});

const header = rank ? `**Global rank:** #${rank.toLocaleString("en-US")}\n\n` : "";
const block = `${header}| Solved | Problem | Difficulty |\n|---|---|---|\n${rows.join("\n")}`;

let md = fs.readFileSync("README.md", "utf8");
md = md.replace(
  /<!-- LEETCODE:START -->[\s\S]*<!-- LEETCODE:END -->/,
  `<!-- LEETCODE:START -->\n${block}\n<!-- LEETCODE:END -->`
);
fs.writeFileSync("README.md", md);
