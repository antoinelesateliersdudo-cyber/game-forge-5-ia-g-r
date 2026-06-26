const $ = (selector) => document.querySelector(selector);

const idea = $("#idea");
const ideaCount = $("#ideaCount");
const step2 = $("#step2");
const step3 = $("#step3");
const step4 = $("#step4");
const promptBox = $("#generatedPrompt");
const aiResponse = $("#aiResponse");
const parseError = $("#parseError");
const preview = $("#preview");
const gameTitle = $("#gameTitle");

let finalPrompt = "";
let generatedHtml = "";
let previewUrl = "";

idea.addEventListener("input", () => {
  ideaCount.textContent = idea.value.length;
});

function buildPrompt() {
  const userIdea = idea.value.trim();
  const difficulty = $("#difficulty").value;
  const visualStyle = $("#visualStyle").value;
  const orientation = $("#orientation").value;
  const realism = $("#realism").value;

  return `Tu es un concepteur et programmeur expert de jeux web.

MISSION
Crée un jeu ORIGINAL, COMPLET et réellement jouable à partir de la demande ci-dessous.

DEMANDE DE L'UTILISATEUR
${userIdea}

PARAMÈTRES
- Difficulté : ${difficulty}
- Style visuel : ${visualStyle}
- Format : ${orientation}\n- Niveau de réalisme : ${realism}

EXIGENCES VISUELLES SPÉCIALES SI LE NIVEAU DE RÉALISME EST "RÉALISTE" OU "HYPER RÉALISTE"
- Ne te contente jamais de formes géométriques simples sans détails.
- Construis un rendu visuel crédible avec plusieurs couches de décor.
- Utilise des ombres dynamiques, lumières directionnelles, dégradés, reflets, brouillard, poussière, étincelles, fumée, traces, impacts et particules lorsque cela convient.
- Ajoute une profondeur visuelle avec parallaxe, perspective, plans avant/arrière et variation de taille.
- Anime les personnages et objets avec plusieurs états : repos, déplacement, attaque, blessure, destruction ou collecte.
- Utilise des silhouettes détaillées dessinées en Canvas, pas seulement des carrés ou emojis.
- Donne aux ennemis des comportements crédibles : poursuite, patrouille, fuite, attaque, anticipation ou coordination.
- Ajoute des réactions visuelles et physiques aux actions : recul, secousses de caméra, vibrations légères, flash d’impact, débris et transitions.
- Pour "hyper réaliste", privilégie une ambiance cinématique avec éclairage dramatique, météo, profondeur atmosphérique, effets de matière et interface discrète.
- Le rendu doit rester entièrement généré en HTML/CSS/JavaScript sans image externe.
- Le réalisme doit aussi concerner les mécaniques : accélération progressive, inertie, gravité cohérente, collisions précises, portée des attaques, temps de récupération et intelligence ennemie.
- Si le réalisme maximal est impossible sans ressources externes, crée l’illusion la plus crédible possible avec Canvas 2D, formes vectorielles détaillées, gradients et effets de particules.

EXIGENCES ABSOLUES
1. Réponds uniquement avec un document HTML complet commençant par <!DOCTYPE html>.
2. Mets tout dans un seul fichier : HTML, CSS et JavaScript intégrés.
3. N'utilise aucune bibliothèque, image, police, son, API ou ressource externe.
4. Le jeu doit fonctionner hors ligne dans Chrome, Edge, Firefox et Safari.
5. Ne reprends pas simplement un modèle en changeant les couleurs ou les icônes.
6. Programme réellement les mécaniques demandées : mouvements, collisions, collecte, attaques, ennemis, niveaux, boss, victoire ou défaite selon la demande.
7. Ajoute :
   - un écran d'accueil ;
   - des instructions claires ;
   - un bouton Démarrer ;
   - un bouton Recommencer ;
   - un score ou une progression visible ;
   - une vraie condition de victoire et une vraie condition de défaite.
8. Utilise requestAnimationFrame pour l'animation.
9. Le jeu doit être agréable visuellement, avec formes détaillées, décors, effets, particules ou animations quand cela convient.
10. Le jeu doit être compatible clavier. Ajoute aussi des boutons tactiles visibles sur téléphone si les déplacements sont nécessaires.
11. Empêche le défilement de la page avec les touches du jeu.
12. Adapte le canvas ou l'interface à la taille de l'écran.
13. N'utilise jamais :
    - fetch ;
    - WebSocket ;
    - localStorage ;
    - document.cookie ;
    - eval ;
    - Function() ;
    - window.open ;
    - navigation vers un autre site ;
    - téléchargement automatique ;
    - accès à window.parent.
14. Vérifie mentalement la cohérence du code avant de répondre.
15. Ne donne aucune explication, aucun commentaire extérieur et aucun bloc Markdown.
16. Ta réponse doit contenir uniquement le fichier HTML final.`;
}

$("#prepare").addEventListener("click", () => {
  if (idea.value.trim().length < 20) {
    alert("Décris ton jeu avec au moins 20 caractères.");
    idea.focus();
    return;
  }
  finalPrompt = buildPrompt();
  promptBox.value = finalPrompt;
  step2.classList.remove("hidden");
  step3.classList.remove("hidden");
  step2.scrollIntoView({ behavior: "smooth", block: "start" });
});

async function copyPrompt() {
  if (!finalPrompt) return;
  try {
    await navigator.clipboard.writeText(finalPrompt);
    return true;
  } catch {
    promptBox.focus();
    promptBox.select();
    document.execCommand("copy");
    return true;
  }
}

$("#copyPrompt").addEventListener("click", async () => {
  await copyPrompt();
  $("#copyPrompt").textContent = "Consigne copiée !";
  setTimeout(() => $("#copyPrompt").textContent = "Copier seulement la consigne", 1800);
});

$("#openChatGPT").addEventListener("click", async () => {
  await copyPrompt();
  window.open("https://chatgpt.com/", "_blank", "noopener,noreferrer");
});

$("#openGrok").addEventListener("click", async () => {
  await copyPrompt();
  window.open("https://grok.com/", "_blank", "noopener,noreferrer");
});

function extractHtml(input) {
  let text = String(input || "").trim();
  if (!text) return "";

  const fenced = text.match(/```(?:html)?\s*([\s\S]*?)```/i);
  if (fenced && /<html|<!doctype/i.test(fenced[1])) text = fenced[1].trim();

  const doctypeIndex = text.search(/<!doctype html>/i);
  const htmlIndex = text.search(/<html[\s>]/i);
  const start = doctypeIndex >= 0 ? doctypeIndex : htmlIndex;

  if (start >= 0) text = text.slice(start);

  const end = text.toLowerCase().lastIndexOf("</html>");
  if (end >= 0) text = text.slice(0, end + 7);

  return text.trim();
}

function validateHtml(html) {
  if (html.length < 500) return "Le code trouvé est trop court pour être un jeu complet.";
  if (!/<html[\s>]/i.test(html)) return "GameForge ne trouve pas la balise <html>.";
  if (!/<body[\s>]/i.test(html)) return "GameForge ne trouve pas la balise <body>.";
  if (!/<script[\s>]/i.test(html)) return "Le jeu ne contient aucun programme JavaScript.";
  if (!/<\/html>/i.test(html)) return "Le fichier HTML semble incomplet : la fin </html> manque.";
  if (/<script[^>]+src=/i.test(html) || /<link[^>]+href=/i.test(html)) {
    return "Le jeu utilise des fichiers externes. Demande à l’IA de produire un fichier totalement autonome.";
  }
  return "";
}

$("#buildGame").addEventListener("click", () => {
  parseError.classList.add("hidden");
  const html = extractHtml(aiResponse.value);
  const validationError = validateHtml(html);

  if (validationError) {
    parseError.textContent = validationError;
    parseError.classList.remove("hidden");
    return;
  }

  generatedHtml = html;
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = URL.createObjectURL(new Blob([generatedHtml], { type: "text/html" }));
  preview.src = previewUrl;

  const titleMatch = generatedHtml.match(/<title>([\s\S]*?)<\/title>/i);
  gameTitle.textContent = titleMatch ? titleMatch[1].replace(/<[^>]+>/g, "").trim() : "Jeu généré";
  step4.classList.remove("hidden");
  step4.scrollIntoView({ behavior: "smooth", block: "start" });
});

$("#clearResponse").addEventListener("click", () => {
  aiResponse.value = "";
  parseError.classList.add("hidden");
});

$("#restartPreview").addEventListener("click", () => {
  if (previewUrl) preview.src = previewUrl;
});

$("#fullscreen").addEventListener("click", () => {
  preview.requestFullscreen?.();
});

$("#download").addEventListener("click", () => {
  if (!generatedHtml) return;
  const safeName = (gameTitle.textContent || "mon-jeu")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  const link = document.createElement("a");
  const url = URL.createObjectURL(new Blob([generatedHtml], { type: "text/html" }));
  link.href = url;
  link.download = `${safeName || "mon-jeu"}.html`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
