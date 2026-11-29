import fs from "node:fs";

const USER = "rhundal";
const LIMIT = 10;

const res = await fetch("https://leetcode.com/graphql", {
  method: "POST",
  headers: { "Content-Type": "application/json", Referer: "https://leetcode.com" },
  body: JSON.stringify({
    query: `query($u:String!,$l:Int){recentAcSubmissionList(username:$u,limit:$l){title titleSlug timestamp}}`,
    variables: { u: USER, l: LIMIT },
  }),
});
const list = (await res.json()).data.recentAcSubmissionList;

const rows = list.map((s) => {
  const d = new Date(s.timestamp * 1000).toISOString().slice(0, 10);
  return `| ${d} | [${s.title}](https://leetcode.com/problems/${s.titleSlug}/) |`;
});
const block = `| Solved | Problem |\n|---|---|\n${rows.join("\n")}`;

let md = fs.readFileSync("README.md", "utf8");
md = md.replace(
  /<!-- LEETCODE:START -->[\s\S]*<!-- LEETCODE:END -->/,
  `<!-- LEETCODE:START -->\n${block}\n<!-- LEETCODE:END -->`
);
fs.writeFileSync("README.md", md);
