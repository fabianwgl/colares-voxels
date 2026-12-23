// The three shots of the opening film: --size 390x844 for an upright phone.
export default async ({ js, zz, shot }) => {
  await js("colares.story.restart?.(); document.getElementById('go').click()"); let t = 0;
  for (const [n, at] of [['1', 2], ['2', 5.4], ['2b', 8], ['3', 10.4], ['3b', 11.8]]) { await zz((at - t) * 1000); t = at; await shot(n); }
};
