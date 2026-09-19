<script>
  import { page } from '$app/stores';

  let value = $state('');
  let status = $state('');
  let preview = $state('');

  // Reflects ?name= straight into the page — same bug, via the URL.
  const nameParam = $page.url.searchParams.get('name');
  if (nameParam) preview = nameParam;

  // Deliberately vulnerable: whatever you type is (a) rendered locally via
  // {@html} so you can test it, and (b) sent to the admin bot as ?name=...
  async function submit() {
    preview = value;
    status = 'sending to the bot...';
    const target = `${$page.url.origin}/?name=${encodeURIComponent(value)}`;
    try {
      const res = await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: target })
      });
      const data = await res.json();
      status = res.ok ? 'the bot looked at it.' : `error: ${data.error}`;
    } catch {
      status = 'the bot never showed up.';
    }
  }
</script>

<main>
  <h1>do you know the definition of insanity ?</h1>
  <p class="quote">
    "insanity is doing the exact same fucking thing... over and over again,
    expecting... shit to change... that... is crazy."
    <span class="who">— Vaas Montenegro</span>
  </p>

  <p class="prompt"> enter the flag:</p>

  <input
    bind:value
    placeholder={"RCTF{...}"}
    onkeydown={(e) => e.key === 'Enter' && submit()}
  />
  <button onclick={submit}>submit</button>

  {#if status}<p class="status">{status}</p>{/if}
  {#if preview}<div class="preview">{@html preview}</div>{/if}

  <p class="quote small">
    "did i ever tell you what the definition of insanity is?"
    <span class="who">— Vaas, probably watching you paste the same payload again</span>
  </p>

 <div >

  <p class="hint">
    <a href="https://github.com/akrist-rai/doyouknowthedefinationofinsanity">github.com/akrist-rai/doyouknowthedefinationofinsanity</a>
  </p>
  
 </div>
</main>

<style>
  :global(html, body) { margin: 0; background: #0e0d0b; }
  main {
    max-width: 680px;
    margin: 0 auto;
    padding: 3rem 2rem;
    color: #e8dfc8;
    font-family: "Lucida Console", Consolas, "DejaVu Sans Mono", monospace;
  }
  h1 { font-size: 1.3rem; font-weight: normal; color: #d7a13b; }
  .quote {
    font-style: italic;
    border-left: 3px solid #7a1f1f;
    padding: 0.5rem 0 0.5rem 1rem;
    color: #cbb98a;
    margin: 1.5rem 0;
  }
  .quote.small { font-size: 0.85rem; margin-top: 2.5rem; }
  .who { display: block; margin-top: 6px; color: #7a6a4a; font-style: normal; }
  .prompt { margin-top: 2rem; }
  input {
    width: 100%;
    box-sizing: border-box;
    background: #1a1712;
    border: 1px solid #4a3d24;
    color: #e8dfc8;
    padding: 10px;
    font-family: inherit;
  }
  .hint {
    position: fixed;
    bottom: 0;
    left: 0;
    width: 100%;
    margin-top: 10px;
    background: #7a1f1f;
    border: 1px solid #4a3d24;
    color: #e8dfc8;
    padding: 7px 16px;
    cursor: pointer;
    font-family: inherit;
  }
  button {
    margin-top: 10px;
    background: #7a1f1f;
    border: 1px solid #4a3d24;
    color: #e8dfc8;
    padding: 7px 16px;
    cursor: pointer;
    font-family: inherit;
  }
  button:hover { background: #921f1f; }
  .status { color: #a08a5c; font-size: 0.85rem; }
  .preview { margin-top: 1rem; border-top: 1px dashed #4a3d24; padding-top: 1rem; }
  .hint { color: #5c4f34; font-size: 0.8rem; margin-top: 3rem; }
  .hint a { color: #a08a5c; }

</style>
