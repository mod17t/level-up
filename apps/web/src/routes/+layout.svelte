<script lang="ts">
  import '@fontsource-variable/hanken-grotesk';
  import '@fontsource-variable/jetbrains-mono';
  import '../app.css';
  import { page } from '$app/state';
  import { afterNavigate } from '$app/navigation';
  // Pages de travail (énoncé + éditeur) : toute la largeur de l'écran.
  const WIDE = new Set(['/exercices/[slug]', '/revision/[carte]', '/epreuves/[niveau]']);

  let { data, children } = $props();

  const nav = [
    { href: '/', label: "Aujourd'hui" },
    { href: '/parcours', label: 'Parcours' },
    { href: '/revision', label: 'Révision' },
    { href: '/gym', label: 'Gym algo' },
    { href: '/sql-du-jour', label: 'SQL du jour' },
    { href: '/competences', label: 'Compétences' },
    { href: '/epreuves', label: 'Épreuves' },
    { href: '/referentiel', label: 'Référentiel' },
  ];
  // Petit écran : une barre courte (accueil, parcours, révision) et un menu qui ouvre tout le reste.
  let menuOpen = $state(false);
  afterNavigate(() => (menuOpen = false));
  const current = $derived(
    [...nav, { href: '/atelier', label: 'Atelier IA' }, { href: '/reglages', label: 'Réglages' }].find((i) => i.href !== '/' && isActive(i.href))?.label ??
      null,
  );

  const isActive = (href: string | null) =>
    href === null ? false : href === '/' ? page.url.pathname === '/' : page.url.pathname === href || page.url.pathname.startsWith(`${href}/`);
</script>

<svelte:head><title>Level Up</title></svelte:head>

{#if data.learner}
  <div class="app">
    <header class="mtop">
      <a class="logo" href="/" aria-label="Level Up, aujourd'hui"><i aria-hidden="true"></i>Level Up</a>
      <a class="quick" href="/parcours" aria-current={isActive('/parcours') ? 'page' : undefined}>Parcours</a>
      <a class="quick" href="/revision" aria-current={isActive('/revision') ? 'page' : undefined}
        >Révision{#if data.reviewDue > 0}<span class="badge" aria-label="{data.reviewDue} à réviser">{data.reviewDue}</span>{/if}</a
      >
      <details class="menu" bind:open={menuOpen}>
        <summary aria-label="Menu{current ? ` (${current})` : ''}"><span class="burger" aria-hidden="true"></span>Menu</summary>
        <nav aria-label="Toutes les rubriques">
          {#each nav as item (item.label)}
            <a href={item.href} aria-current={isActive(item.href) ? 'page' : undefined}>{item.label}</a>
          {/each}
          <a href="/atelier" aria-current={isActive('/atelier') ? 'page' : undefined}>Atelier IA</a>
          <a href="/reglages" aria-current={isActive('/reglages') ? 'page' : undefined}>Réglages</a>
          <form method="POST" action="/logout"><button class="linkish" type="submit">Se déconnecter</button></form>
        </nav>
      </details>
    </header>
    <nav class="side" aria-label="Navigation principale">
      <a class="logo" href="/"><i aria-hidden="true"></i>Level Up</a>
      {#each nav as item (item.label)}
        {#if item.href}
          <a href={item.href} aria-current={isActive(item.href) ? 'page' : undefined}
            >{item.label}{#if item.href === '/revision' && data.reviewDue > 0}<span class="badge" aria-label="{data.reviewDue} à réviser">{data.reviewDue}</span
              >{/if}</a
          >
        {:else}
          <span class="soon" title="Arrive dans une prochaine étape">{item.label} <small>bientôt</small></span>
        {/if}
      {/each}
      <div class="sep"></div>
      <a class="claude" href="/atelier" aria-current={isActive('/atelier') ? 'page' : undefined}>Atelier IA</a>
      <a href="/reglages" aria-current={page.url.pathname === '/reglages' ? 'page' : undefined}>Réglages</a>
      <form method="POST" action="/logout" class="logout">
        <button class="linkish" type="submit">Se déconnecter</button>
      </form>
    </nav>
    <main class:wide={WIDE.has(page.route.id ?? '')}>{@render children()}</main>
  </div>
{:else}
  <main class="solo">{@render children()}</main>
{/if}

<style>
  .app {
    display: grid;
    grid-template-columns: 220px minmax(0, 1fr);
    min-height: 100vh;
  }
  .side {
    background: var(--plane);
    padding: 20px 14px;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .logo {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 700;
    font-size: 19px;
    letter-spacing: -0.02em;
    margin: 0 8px 18px;
    text-decoration: none;
  }
  .logo i {
    width: 22px;
    height: 22px;
    background: var(--ink);
    display: inline-block;
    clip-path: polygon(0 100%, 0 60%, 33% 60%, 33% 30%, 66% 30%, 66% 0, 100% 0, 100% 100%);
  }
  .side a:not(.logo),
  .soon {
    display: flex;
    justify-content: space-between;
    align-items: center;
    text-decoration: none;
    padding: 9px 10px;
    border-radius: 6px;
    font-weight: 500;
  }
  .side a:not(.logo):hover {
    background: var(--plane2);
  }
  .side a[aria-current] {
    background: var(--bg);
    box-shadow: inset 3px 0 0 var(--ink);
  }
  .soon {
    color: var(--soft);
    cursor: default;
  }
  .badge {
    background: var(--yel);
    color: var(--onyel);
    border-radius: 99px;
    font-size: 12px;
    font-weight: 700;
    padding: 0 7px;
    margin-left: 6px;
  }
  .soon small {
    font-size: 12px;
  }
  .sep {
    height: 1px;
    background: var(--line);
    margin: 12px 8px;
  }
  .claude {
    margin-top: auto;
  }
  .logout {
    margin: 8px 10px 0;
  }
  .linkish {
    background: none;
    border: 0;
    padding: 0;
    color: var(--soft);
    font: 14px var(--sans);
    text-decoration: underline;
    cursor: pointer;
  }
  main {
    padding: 28px max(3vw, 16px) 48px;
    max-width: 1240px;
  }
  main.wide {
    max-width: 1840px;
  }
  .solo {
    max-width: 460px;
    margin: 10vh auto;
    padding: 0 16px;
  }
  .mtop {
    display: none;
  }
  @media (max-width: 900px) {
    .app {
      grid-template-columns: minmax(0, 1fr);
    }
    .side {
      display: none;
    }
    .mtop {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 8px 12px;
      background: var(--plane);
      position: sticky;
      top: 0;
      z-index: 5;
    }
    .mtop .logo {
      margin: 0 auto 0 0;
      font-size: 16px;
    }
    .quick {
      text-decoration: none;
      padding: 8px 10px;
      border-radius: 6px;
      font-weight: 500;
      display: inline-flex;
      align-items: center;
    }
    .quick[aria-current] {
      box-shadow: inset 0 -3px 0 var(--ink);
    }
    .menu summary {
      list-style: none;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      border-radius: 6px;
      font-weight: 600;
      border: 1px solid var(--line);
    }
    .menu summary::-webkit-details-marker {
      display: none;
    }
    .menu[open] summary {
      background: var(--bg);
    }
    .burger,
    .burger::before,
    .burger::after {
      display: block;
      width: 16px;
      height: 2px;
      background: currentColor;
      border-radius: 2px;
      position: relative;
    }
    .burger::before,
    .burger::after {
      content: '';
      position: absolute;
      left: 0;
    }
    .burger::before {
      top: -5px;
    }
    .burger::after {
      top: 5px;
    }
    .menu nav {
      position: absolute;
      left: 0;
      right: 0;
      top: 100%;
      background: var(--plane);
      border-bottom: 1px solid var(--line);
      padding: 8px 12px 14px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4px;
      box-shadow: 0 8px 16px rgb(0 0 0 / 0.15);
    }
    .menu nav a {
      text-decoration: none;
      padding: 12px;
      border-radius: 8px;
      font-weight: 500;
      background: var(--bg);
    }
    .menu nav a[aria-current] {
      box-shadow: inset 3px 0 0 var(--ink);
      font-weight: 700;
    }
    .menu nav form {
      grid-column: 1 / -1;
      padding: 6px 4px 0;
    }
  }
</style>
