/* AfriYield bilingual layer — English / Français. No external translation service. */
(function () {
  "use strict";
  var KEY = "afriyield.language.v1";
  var LANGS = ["en", "fr"];
  var dictionary = {
    "Forgot password?":"Mot de passe oublié ?",
    "New password":"Nouveau mot de passe",
    "Update password":"Modifier le mot de passe",
    "Enter a new password to complete your account recovery.":"Saisissez un nouveau mot de passe pour finaliser la récupération du compte.",
    "Enter your email address first.":"Saisissez d’abord votre adresse e-mail.",
    "If an account exists, a password reset link will be sent.":"Si le compte existe, un lien de réinitialisation sera envoyé.",
    "Password reset request failed.":"La demande de réinitialisation a échoué.",
    "Password updated. You can now continue.":"Le mot de passe a été modifié. Vous pouvez continuer.",
    "Password update failed.":"La modification du mot de passe a échoué.",
    "Signed-in portfolios are stored separately on this browser. Choose Save/Load to back up or restore your account portfolio. There is no automatic sync.":"Les portefeuilles des comptes sont séparés dans ce navigateur. Utilisez Enregistrer/Charger pour sauvegarder ou restaurer. Il n’y a pas de synchronisation automatique.",
    "Save portfolio to account":"Sauvegarder dans le compte",
    "Load saved portfolio":"Charger le portefeuille sauvegardé",
    "Saved ":"Enregistré : ",
    " holdings to your account.":" placements dans votre compte.",
    "Loaded ":"Chargé : ",
    " holdings from your account.":" placements depuis votre compte.",
    "INVESTMENT LAB":"LABORATOIRE FINANCIER",
    "Workspace":"Espace de travail",
    "Overview":"Vue d’ensemble",
    "My portfolio":"Mon portefeuille",
    "Calculators":"Calculateurs",
    "Learn":"Apprendre",
    "Learn before you invest.":"Apprenez avant d’investir.",
    "Explore scenarios, understand risk and make informed decisions. No sign-up required.":"Explorez des scénarios, comprenez les risques et prenez des décisions éclairées. Aucun compte requis.",
    "Welcome to your investment lab":"Bienvenue dans votre laboratoire d’investissement",
    "Built for curious African investors":"Conçu pour les investisseurs africains curieux",
    "Manual data · Not live":"Données manuelles · Pas en direct",
    "PLAN · CALCULATE · LEARN":"PLANIFIER · CALCULER · APPRENDRE",
    "Grow your knowledge.":"Développez vos connaissances.",
    "Understand your money.":"Comprenez votre argent.",
    "Track your share holdings, explore dividends and currency conversions, and learn investing step by step. Made with African markets in mind.":"Suivez vos actions, explorez les dividendes et les conversions de devises, et apprenez à investir étape par étape. Pensé pour les marchés africains.",
    "Try the calculators ↗":"Essayer les calculateurs ↗",
    "Start learning":"Commencer à apprendre",
    "Future potential":"Potentiel futur",
    "Think long term.":"Pensez à long terme.",
    "Concept art · no market data":"Illustration · aucune donnée boursière",
    "✦ Know your numbers":"✦ Maîtrisez vos chiffres",
    "Portfolio at a glance":"Votre portefeuille en bref",
    "Calculated using your own entries and manual FX rates.":"Calculé à partir de vos données et taux de change saisis manuellement.",
    "Manage holdings →":"Gérer les placements →",
    "Cost basis · NGN equivalent":"Montant investi · équivalent NGN",
    "Total amount invested":"Capital total investi",
    "Portfolio value · NGN equivalent":"Valeur du portefeuille · équivalent NGN",
    "Not a live market valuation":"Évaluation non actualisée en direct",
    "Unrealized return":"Plus-value latente",
    "Change from purchase":"Variation depuis l’achat",
    "Value · USD equivalent":"Valeur · équivalent USD",
    "Illustrative manual FX":"Taux de change indicatifs",
    "How investment growth works":"Comprendre la croissance d’un placement",
    "Illustrative rising-growth pattern, not DANGREF performance.":"Courbe de croissance fictive, non liée à DANGREF.",
    "Learning example":"Exemple pédagogique",
    "Starting point":"Point de départ",
    "Hypothetical future":"Futur hypothétique",
    "Remember: markets can also go down.":"Rappel : les marchés peuvent aussi baisser.",
    "An illustrative chart isn't a forecast. Test positive and negative outcomes in the calculators before making decisions.":"Ce graphique illustratif n’est pas une prévision. Testez des scénarios favorables et défavorables avant toute décision.",
    "Portfolio snapshot":"Aperçu du portefeuille",
    "View full portfolio →":"Voir le portefeuille →",
    "Sample Dangote holdings are included for learning. Edit or remove them at any time.":"Des actions Dangote fictives sont incluses comme exemple. Modifiez-les ou supprimez-les à tout moment.",
    "MY PORTFOLIO":"MON PORTEFEUILLE",
    "Know what you own.":"Comprenez vos placements.",
    "Add the shares you hold and update their reference market prices manually. Amounts in other currencies are converted using your editable FX assumptions.":"Ajoutez vos actions et actualisez manuellement leurs cours de référence. Les devises sont converties à partir de vos hypothèses de taux modifiables.",
    "Your holdings":"Vos placements",
    "Stored in this browser only. No broker connection.":"Stockés uniquement dans ce navigateur. Aucune connexion à un courtier.",
    "Export CSV ↓":"Exporter CSV ↓",
    "+ Add holding":"+ Ajouter un placement",
    "Company / ticker":"Entreprise / symbole",
    "Quantity":"Quantité",
    "Buy price":"Prix d’achat",
    "Reference price":"Cours indicatif",
    "Market value":"Valeur estimée",
    "Return":"Rendement",
    "Action":"Action",
    "Valuation excludes brokerage fees, withholding taxes, currency conversion charges and trading slippage. There is no connection to Nigerian Exchange, Bamboo, or any broker. You must enter current prices yourself.":"Cette évaluation exclut commissions, retenues fiscales, frais de change et écarts d’exécution. L’application n’est reliée ni à la Bourse nigériane, ni à Bamboo, ni à un courtier. Saisissez vous-même les cours actuels.",
    "Data and privacy:":"Données et confidentialité :",
    "All portfolio information is saved locally in your device's browser storage. Clearing browser data removes it; other devices will not sync. Export a CSV backup if needed. Do not enter account passwords or bank details here.":"Les informations sont enregistrées localement dans votre navigateur. Les effacer supprime les données ; aucun autre appareil n’est synchronisé. Exportez une sauvegarde CSV au besoin. Ne saisissez jamais de mots de passe bancaires.",
    "THE TOOLKIT":"BOÎTE À OUTILS",
    "Run the numbers yourself.":"Faites vos propres calculs.",
    "Model share price movements, dividends and long-term savings. These are educational calculators, not forecasts or investment advice.":"Simulez l’évolution des cours, les dividendes et l’épargne à long terme. Ces outils sont pédagogiques, et non des prévisions ou des conseils financiers.",
    "Share return & dividend calculator":"Calculateur d’actions et de dividendes",
    "Pre-filled with a 440-share Dangote learning example.":"Prérempli avec un exemple de 440 actions Dangote.",
    "Equities":"Actions",
    "Number of shares":"Nombre d’actions",
    "Purchase price (NGN)":"Prix d’achat (NGN)",
    "Hypothetical market price (NGN)":"Cours hypothétique (NGN)",
    "Assumed dividend / share (NGN)":"Dividende supposé / action (NGN)",
    "Illustrative withholding tax (%)":"Retenue fiscale indicative (%)",
    "Extra price scenario (%)":"Scénario de variation du cours (%)",
    "Cost basis":"Capital investi",
    "Reference market value":"Valeur indicative",
    "Unrealized profit / loss":"Gain / perte latent(e)",
    "Net illustrative dividend":"Dividende net indicatif",
    "Scenario portfolio value":"Valeur du portefeuille simulée",
    "Reference value in USD":"Valeur indicative en USD",
    "₦629 and ₦16 are manually entered example assumptions, not live prices or guaranteed dividends. Dividends are separate from share-price gains.":"Les valeurs ₦629 et ₦16 sont des hypothèses saisies manuellement, ni des cours en direct ni des dividendes garantis. Les dividendes sont distincts des plus-values.",
    "Currency conversion lab":"Laboratoire de conversion de devises",
    "Enter your own rate: units of local currency per 1 USD.":"Saisissez votre taux : unités de devise locale pour 1 USD.",
    "Rates shown are sample assumptions,":"Les taux affichés sont des exemples,",
    "not today's exchange rates":"et non les taux du jour",
    ". Check a licensed provider before converting or transferring funds.":". Vérifiez auprès d’un prestataire agréé avant une conversion ou un transfert.",
    "NGN per USD":"NGN pour 1 USD",
    "XAF per USD":"XAF pour 1 USD",
    "GHS per USD":"GHS pour 1 USD",
    "KES per USD":"KES pour 1 USD",
    "Amount":"Montant",
    "From currency":"Devise d’origine",
    "To currency":"Devise cible",
    "Estimated converted amount":"Montant converti estimé",
    "No bank fees or buy/sell spread included. Rates persist locally on this device. This app does not execute currency transfers.":"Les frais bancaires et écarts achat/vente ne sont pas inclus. Vos taux restent sur cet appareil. L’application n’effectue aucun transfert.",
    "Long-term growth explorer":"Simulateur de croissance à long terme",
    "Illustrate compounding with monthly contributions.":"Illustrez les intérêts composés et les versements mensuels.",
    "Planning":"Planification",
    "Starting savings (NGN)":"Épargne initiale (NGN)",
    "Monthly contribution (NGN)":"Versement mensuel (NGN)",
    "Hypothetical annual growth (%)":"Croissance annuelle hypothétique (%)",
    "Years":"Années",
    "Projected total (not guaranteed)":"Capital projeté (non garanti)",
    "Estimated growth over contributions":"Gain estimé sur les versements",
    "Uses a constant hypothetical annual rate converted to monthly growth, with contributions at each month-end. Actual investments fluctuate, including losses. Excludes taxes, inflation and fees.":"Utilise un taux annuel hypothétique constant, mensualisé, avec versements en fin de mois. Les placements peuvent fluctuer et perdre de la valeur. Hors impôts, inflation et frais.",
    "LEARNING CENTER":"CENTRE D’APPRENTISSAGE",
    "Invest with understanding.":"Investissez en connaissance de cause.",
    "Short, practical lessons to help you understand important investment concepts before using your own money.":"Des leçons courtes et pratiques pour comprendre les notions essentielles avant d’investir.",
    "Basics":"Bases",
    "What is a share?":"Qu’est-ce qu’une action ?",
    "A share is a small ownership interest in a company. Its price can rise or fall.":"Une action représente une petite part de propriété d’une entreprise. Son cours peut monter ou baisser.",
    "Read the lesson →":"Lire la leçon →",
    "Owning shares may provide value through changing market prices and distributions, such as dividends. Neither is guaranteed. Ownership does not mean you can withdraw the amount you invested whenever you wish at the same price.":"Détenir des actions peut générer des gains par l’évolution du cours et les dividendes. Rien n’est garanti. Détenir des actions ne signifie pas pouvoir récupérer son investissement au même prix et à tout moment.",
    "IPO, allotment & listing":"Introduction en bourse, attribution et cotation",
    "Applying for shares, receiving allotment, and trading on a stock exchange are separate steps.":"Souscrire, recevoir une attribution et négocier en bourse sont trois étapes distinctes.",
    "An initial public offering offers shares to investors. Your application can be accepted, partially allocated or refunded according to offer terms. Your broker or custodian must confirm your credited holdings before you assume they are available to trade.":"Une introduction en bourse propose des actions aux investisseurs. Votre souscription peut être acceptée, partiellement attribuée ou remboursée selon les modalités. Votre intermédiaire doit confirmer les titres crédités avant toute négociation.",
    "Income":"Revenus",
    "How dividends work":"Comment fonctionnent les dividendes",
    "Dividends are distributions a company may declare to eligible shareholders.":"Les dividendes sont des distributions qu’une société peut décider de verser aux actionnaires éligibles.",
    "Gross dividend = number of eligible shares × dividend per share. Net payout may be lower after applicable withholding tax, broker/custodian charges or conversion costs. Record dates, approval and eligibility matter. Future dividends are never promised by historic payouts.":"Dividende brut = actions éligibles × dividende par action. Le net peut diminuer à cause des impôts, commissions et frais de change. La date d’enregistrement, l’approbation et l’éligibilité sont essentielles. Les versements passés ne garantissent pas les futurs.",
    "Currencies":"Devises",
    "Foreign exchange risk":"Risque de change",
    "When you invest across borders, your returns also depend on exchange rates.":"Lorsque vous investissez à l’étranger, votre rendement dépend aussi des taux de change.",
    "A share can gain value in NGN while losing value when translated to XAF or USD if exchange rates move against you. Consider conversion spreads, withdrawal limits and international tax obligations. The currency lab uses manual estimates.":"Une action peut monter en NGN mais perdre de la valeur en XAF ou USD si le taux évolue défavorablement. Tenez compte des marges de change, limites de retrait et obligations fiscales. Les taux saisis sont manuels.",
    "Risk":"Risque",
    "Risk, diversification & scams":"Risques, diversification et escroqueries",
    "Markets are uncertain. Keeping all your money in one company increases concentration risk.":"Les marchés sont incertains. Investir tout son argent dans une société accroît le risque de concentration.",
    "Think about your emergency savings, investment horizon, fees, and the risk of losing principal. Verify platforms with relevant regulators. Never transfer funds to a stranger who promises IPO allocation or dividend release.":"Tenez compte de votre épargne de précaution, de votre horizon, des frais et du risque de perte en capital. Vérifiez les plateformes auprès des autorités compétentes. Ne payez jamais un inconnu promettant une attribution ou un dividende.",
    "Practice":"Exercice",
    "Understanding your gain":"Comprendre vos gains",
    "Learn the difference between a paper return and a realized return.":"Apprenez à distinguer les gains latents et les gains réalisés.",
    "If 440 shares cost ₦525 each, your cost basis is ₦231,000. At a hypothetical ₦600 reference price, their paper value is ₦264,000 and unrealized gain is ₦33,000 before fees and taxes. The gain is not cash until you sell and settle the transaction.":"Si 440 actions coûtent ₦525 chacune, le capital est de ₦231 000. À un cours hypothétique de ₦600, leur valeur est de ₦264 000 et le gain latent de ₦33 000, avant frais et impôts. Ce n’est pas du cash tant que la vente n’est pas réglée.",
    "Quick knowledge check":"Vérifiez vos connaissances",
    "Choose the correct answer to test yourself.":"Choisissez la bonne réponse.",
    "1 question":"1 question",
    "If a share you bought at ₦525 now has a market reference price of ₦600, what is the difference before fees?":"Si une action achetée ₦525 affiche maintenant un cours indicatif de ₦600, quelle est la différence avant frais ?",
    "A guaranteed ₦75 cash dividend":"Un dividende garanti de ₦75",
    "A ₦75 unrealized gain per share":"Une plus-value latente de ₦75 par action",
    "A ₦75 loss per share":"Une perte de ₦75 par action",
    "Check answer":"Vérifier",
    "An educational prototype":"Un prototype pédagogique",
    "Powered by Kallen Meridian Labs":"Propulsé par Kallen Meridian Labs",
    "POWERED BY KALLEN MERIDIAN LABS":"PROPULSÉ PAR KALLEN MERIDIAN LABS",
    "Not a broker · No live prices · No investment advice":"Pas un courtier · Pas de cours en direct · Pas de conseil financier",
    "Not a broker · No live prices · No investment advice ·":"Pas un courtier · Pas de cours en direct · Pas de conseil financier ·",
    "View source on GitHub ↗":"Voir le code sur GitHub ↗",
    "Add holding":"Ajouter un placement",
    "Only enter amounts you are comfortable storing on this device.":"Saisissez uniquement les montants que vous acceptez d’enregistrer sur cet appareil.",
    "Ticker / symbol":"Symbole boursier",
    "Company name":"Nom de l’entreprise",
    "Currency":"Devise",
    "Shares owned":"Actions détenues",
    "Cost per share":"Prix d’achat par action",
    "Reference price per share":"Cours indicatif par action",
    "Cancel":"Annuler",
    "Save holding":"Enregistrer",
    "Edit":"Modifier",
    "Remove":"Supprimer",
    "Sign in":"Connexion",
    "My account":"Mon compte",
    "Secure account":"Compte sécurisé",
    "Registration requires a configured authentication service. Calculators remain available without an account.":"L’inscription nécessite un service d’authentification configuré. Les calculateurs restent accessibles sans compte.",
    "Account registration is not activated yet.":"L’inscription n’est pas encore activée.",
    "Create account":"Créer un compte",
    "Log in":"Se connecter",
    "Email address":"Adresse e-mail",
    "Password":"Mot de passe",
    "Use at least 10 characters.":"Utilisez au moins 10 caractères.",
    "Continue":"Continuer",
    "Log out":"Se déconnecter",
    "Close":"Fermer",
    "Configure Supabase Auth in the public config to enable secure sign-up. No passwords are stored by this website.":"Configurez Supabase Auth pour activer l’inscription sécurisée. Aucun mot de passe n’est conservé par ce site.",
    "Your account is connected to the authentication provider. Portfolio sync is not yet enabled.":"Votre compte est connecté au fournisseur d’authentification. La synchronisation du portefeuille n’est pas encore activée.",
    "Check your inbox to confirm your email address.":"Consultez votre boîte mail pour confirmer votre adresse e-mail.",
    "Account created. Please confirm your email if requested.":"Compte créé. Confirmez votre adresse e-mail si nécessaire.",
    "Signed out successfully.":"Déconnexion réussie.",
    "Please sign in to manage your account.":"Connectez-vous pour gérer votre compte.",
    "Email and password are required.":"L’adresse e-mail et le mot de passe sont obligatoires.",
    "Password must contain at least 10 characters.":"Le mot de passe doit contenir au moins 10 caractères.",
    "Connected as":"Connecté en tant que",
    "Create an account with your email.":"Créez un compte avec votre adresse e-mail."
  };
  var originals = new WeakMap();
  var current = getLanguage();
  var processing = false;
  var inverse = {};
  Object.keys(dictionary).forEach(function (k) { inverse[dictionary[k]] = k; });
  function getLanguage() {
    try { return localStorage.getItem(KEY) === "fr" ? "fr" : "en"; } catch (_) { return "en"; }
  }
  function storeLanguage(language) {
    try { localStorage.setItem(KEY, language); } catch (_) { /* Private mode. */ }
  }
  function translateValue(s,language) {
    var exact = dictionary[s];
    if (language === "fr") {
      if (exact) return exact;
      var count = s.match(/^(\d+) holdings?$/);
      if (count) return count[1] + (count[1] === "1" ? " placement" : " placements");
      return s;
    }
    return inverse[s] || s;
  }
  function updateNode(node) {
    var parent = node.parentElement;
    if (!parent || parent.closest("script,style,noscript,textarea,input,select,option,[data-no-translate]")) return;
    var currentText = node.nodeValue;
    var key = currentText.trim();
    if (!key) return;
    var original = originals.get(node);
    if (!original || (key !== original && key !== translateValue(original, "fr") && key !== translateValue(original, "en"))) {
      original = inverse[key] || key;
      originals.set(node, original);
    }
    var translated = translateValue(original, current);
    if (key !== translated) {
      var first = currentText.indexOf(key);
      node.nodeValue = currentText.slice(0,first) + translated + currentText.slice(first+key.length);
    }
  }
  function scan(root) {
    if (!root || processing) return;
    processing = true;
    try {
      var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      var node;
      while ((node = walker.nextNode())) updateNode(node);
      if (root.nodeType === Node.TEXT_NODE) updateNode(root);
    } finally { processing = false; }
  }
  function apply() {
    document.documentElement.lang = current;
    var toggle = document.getElementById("localeSwitcher");
    if (toggle) { toggle.textContent = current === "en" ? "FR" : "EN"; toggle.setAttribute("aria-label",current === "en" ? "Passer en français" : "Switch to English"); }
    scan(document.body);
    window.dispatchEvent(new CustomEvent("afriyield:language",{detail:{language:current}}));
  }
  document.getElementById("localeSwitcher")?.addEventListener("click",function () {
    current = current === "en" ? "fr" : "en";
    storeLanguage(current);
    apply();
  });
  var pending = false;
  var observer = new MutationObserver(function () {
    if (pending) return;
    pending = true;
    queueMicrotask(function () { pending = false; scan(document.body); });
  });
  observer.observe(document.body,{childList:true,characterData:true,subtree:true});
  window.AfriYieldI18n = {
    language:function () { return current; },
    t:function (s) { return translateValue(s,current); }
  };
  apply();
})();
