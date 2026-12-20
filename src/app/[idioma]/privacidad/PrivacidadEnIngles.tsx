import estilos from "./privacidad.module.css";

export function PrivacidadEnIngles() {
  return (
    <>
      <h1>Privacy</h1>
      <p className={estilos.fecha}>Last updated: December 19, 2026</p>
      <p>
        Game Recommender is a free, personal project. It has no ads, doesn’t track what you do and doesn’t sell your data. It stores as little as possible to show you your library and recommend games.
      </p>

      <h2>What is stored</h2>
      <p>If you only look at the example, nothing. If you sign in with Steam:</p>
      <ul>
        <li>Your SteamID, the public number of your account, with the dates of your first and last sign-in.</li>
        <li>A copy of your library: your games and how long you’ve played each one.</li>
        <li>Your last 10 requests: what you wrote, the date and the recommended games.</li>
        <li>The games you marked as “Not interested”.</li>
        <li>How many requests you’ve made today, with a code instead of your SteamID.</li>
      </ul>
      <p>
        Your Steam name doesn’t go into the database: it stays in the server’s memory for up to 24 hours. The page never sees your password, because you type it on Steam’s site. Your games are only read when you use the page.
      </p>

      <h2>Where, and who receives it</h2>
      <ul>
        <li><strong>Supabase</strong> stores the database in the United States.</li>
        <li><strong>Vercel</strong> hosts the page in the United States. Like any server, it receives technical data about your visit, such as your IP address.</li>
        <li>
          <strong>Cloudflare</strong> runs the AI. It receives your most played games, with their hours, the ones it could recommend and what you write when you ask. It doesn’t receive your name or your SteamID. According to{" "}
          <a href="https://developers.cloudflare.com/workers-ai/platform/data-usage/">its terms</a>, it doesn’t keep this after responding or use it to train models.
        </li>
        <li><strong>Steam</strong> confirms who you are and provides the game data. Covers load from its servers, which receive your IP address.</li>
      </ul>
      <p>Don’t include personal information when you ask for recommendations: it isn’t needed.</p>

      <h2>Cookies</h2>
      <p>
        Two are necessary: one protects the Steam sign-in and lasts 10 minutes; the other keeps you signed in for 30 days, or until you sign out. If you change the language yourself, a third one remembers it for a year. There are no advertising or tracking cookies.
      </p>

      <h2>How long it’s kept and how to delete it</h2>
      <p>
        You can delete everything whenever you like with “Delete my data”, at the end of your library. If you don’t sign in for 12 months, it’s deleted automatically. The only thing left, until the next day, is how many requests you made today, without storing who you are.
      </p>

      <h2>Minors</h2>
      <p>
        Steam requires you to be at least 13 to open an account, and so does this page. It doesn’t recommend games with explicit sexual content.
      </p>

      <h2>Recommendations and Steam data</h2>
      <p>
        Recommendations are chosen by an AI and can be wrong. Steam data is shown as is, with no guarantee that it’s accurate, complete or always available. Neither Valve, Steam nor the publishers of the games are responsible for it, or for any damages that come from using it.
      </p>
      <p>This page is not affiliated with Valve or Steam, which are trademarks of Valve Corporation.</p>

      <h2>Contact</h2>
      <p>
        If you have a question, write on <a href="https://github.com/Okeraam/gamerecommender/issues">GitHub</a>. Whatever you write there is public: don’t include personal information.
      </p>
    </>
  );
}
