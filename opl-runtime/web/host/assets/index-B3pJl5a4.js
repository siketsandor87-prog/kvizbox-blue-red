var Xt=Object.defineProperty;var en=(e,t,n)=>t in e?Xt(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n;var I=(e,t,n)=>en(e,typeof t!="symbol"?t+"":t,n);import{P as ae}from"./phaser-DDdw4c5O.js";import{P as tn,c as yt,n as $e,e as nn,i as on,r as an,a as rn,b as ln,S as sn,s as dn,d as vt,l as xt,f as cn,H as un}from"./game-external-B-0DfrGu.js";import{r as Te,e as Se,l as Ae,n as rt,a as pn,t as Le,b as lt,h as R,c as mn,p as kt,B as hn,d as gn,f as fn}from"./host-scenes-C3SU-HAk.js";import{Q as et}from"./qrcode-CBrEXLyF.js";import{l as wt}from"./socket-io-8ErS_U3B.js";import"./vendor-EBFWUnNj.js";(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))o(a);new MutationObserver(a=>{for(const r of a)if(r.type==="childList")for(const l of r.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&o(l)}).observe(document,{childList:!0,subtree:!0});function n(a){const r={};return a.integrity&&(r.integrity=a.integrity),a.referrerPolicy&&(r.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?r.credentials="include":a.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function o(a){if(a.ep)return;a.ep=!0;const r=n(a);fetch(a.href,r)}})();const Oe="hostPerfTelemetry";function De(e){return e.registry.get(Oe)??new Map}class bn{constructor(t,n,o=n){I(this,"tracker");this.game=t,this.sceneKey=n,this.tracker=new tn({sourceKind:"host",ownerKey:n,sourceId:o,publishEveryMs:120,onPublish:a=>{const r=yt(a);if(!r)return;const l=new Map(De(this.game));l.set(this.sceneKey,r),this.game.registry.set(Oe,l)}})}sample(t){return this.tracker.sample(t)}clear(){this.tracker.clear();const t=new Map(De(this.game));t.delete(this.sceneKey),this.game.registry.set(Oe,t)}}function yn(e){return Array.from(De(e).values())}const vn=["click","dblclick","contextmenu","mousedown","mousemove","mouseup","pointerdown","pointermove","pointerup","pointercancel","touchstart","touchmove","touchend","touchcancel","wheel"],S={zIndex:{join:String(Ae.join),debug:String(Ae.debug),dock:String(Ae.dock),controls:String(Ae.controls)},offset:{edge:"18px",dockBottom:"16px"},surface:{glass:"var(--scrim-surface)",glassStrong:"var(--surface)",glassDeep:"var(--scrim-surface-soft)"},border:{subtle:"1px solid var(--line)"},shadow:{dock:Se.dock,dockActive:Se.dockActive,panel:Se.panel,card:Se.card},radius:{panel:`${Te.lg}px`,section:`${Te.md}px`,control:`${Te.sm}px`,pill:`${Te.pill}px`},focusRing:"0 0 0 3px var(--accent-strong)"};function U(e,t){Object.assign(e.style,t)}function fe(e){const t=n=>{n.stopPropagation()};for(const n of vn)e.addEventListener(n,t)}function Ee(e="dark"){const t=document.createElement("div");return fe(t),U(t,{display:"grid",gap:"12px",padding:"16px",background:e==="paper"?S.surface.glassStrong:S.surface.glass,border:S.border.subtle,borderRadius:S.radius.panel,boxShadow:S.shadow.panel,color:"var(--ink)",fontFamily:"var(--font-body)",backdropFilter:e==="paper"?"none":"blur(10px)"}),t}function We(e="dark"){const t=document.createElement("div");return U(t,{borderRadius:S.radius.section,border:S.border.subtle,background:e==="paper"?"var(--surface-muted)":S.surface.glassDeep}),t}function de(e,t="neutral"){const n=document.createElement("button");n.type="button",n.textContent=e;const o=t==="danger"?{border:"1px solid color-mix(in srgb, var(--danger) 40%, transparent)",background:"var(--danger-soft)",color:"var(--danger)"}:t==="accent"?{border:"1px solid var(--accent)",background:"var(--accent)",color:"var(--on-accent)"}:{border:S.border.subtle,background:"var(--surface)",color:"var(--ink)"};return U(n,{...o,padding:"8px 14px",borderRadius:S.radius.pill,fontFamily:"var(--font-body)",fontSize:"13px",fontWeight:"600",cursor:"pointer",touchAction:"manipulation",transition:"background 140ms ease, border-color 140ms ease, color 140ms ease"}),n}function St(e,t){const n=document.createElement("button");n.type="button",U(n,{position:"relative",overflow:"hidden",isolation:"isolate",border:S.border.subtle,borderRadius:S.radius.pill,width:"52px",height:"52px",padding:"0",background:"var(--surface)",color:"var(--ink)",fontFamily:"var(--font-body)",cursor:"pointer",boxShadow:S.shadow.dock,display:"grid",placeItems:"center",touchAction:"manipulation",transition:"transform 160ms ease, border-color 160ms ease, box-shadow 160ms ease, background 160ms ease, color 160ms ease, opacity 160ms ease",outline:"none"}),n.dataset.borderColor="var(--line)",n.dataset.boxShadow=S.shadow.dock,n.dataset.iconTransform="rotate(0deg)",n.setAttribute("aria-label",e),n.setAttribute("aria-expanded","false"),n.title=e,n.innerHTML=`
    <span data-host-chrome-icon style="display: grid; place-items: center; transition: transform 180ms ease;">
      ${t}
    </span>
  `;const o=a=>{if(n.disabled)return;const r=n.getAttribute("aria-expanded")==="true";n.style.transform=a?"translateY(-2px) scale(1.03)":"translateY(0) scale(1)",n.style.borderColor=a?"color-mix(in srgb, var(--accent) 55%, transparent)":n.dataset.borderColor??"var(--line)",n.style.boxShadow=a?`${Se.panel}, ${S.focusRing}`:n.dataset.boxShadow??S.shadow.dock;const l=n.querySelector("[data-host-chrome-icon]");l&&(l.style.transform=a?r?"rotate(58deg)":"rotate(18deg)":n.dataset.iconTransform??"rotate(0deg)")};return n.addEventListener("pointerenter",()=>o(!0)),n.addEventListener("pointerleave",()=>o(!1)),n.addEventListener("focus",()=>o(!0)),n.addEventListener("blur",()=>o(!1)),n}function Ct(e,t){const n=t.active===!0,o=t.disabled===!0,a=n?"var(--accent-strong)":"var(--line)",r=n?S.shadow.dockActive:S.shadow.dock,l=n?"rotate(45deg)":"rotate(0deg)",p=e.querySelector("[data-host-chrome-icon]");e.dataset.borderColor=a,e.dataset.boxShadow=r,e.dataset.iconTransform=l,e.disabled=o,e.style.background=n?"var(--accent)":"var(--surface)",e.style.borderColor=a,e.style.boxShadow=r,e.style.color=n?"var(--on-accent)":"var(--ink)",e.style.cursor=o?"default":"pointer",e.style.opacity=o?"0.45":"1",e.style.transform="translateY(0) scale(1)",e.setAttribute("aria-expanded",n?"true":"false"),t.label&&(e.title=t.label,e.setAttribute("aria-label",t.label)),p&&(p.style.transform=l)}const Lt="open-party-lab.host-debug-overlay";function Et(){return typeof window<"u"&&typeof window.localStorage<"u"}function xn(){return typeof window>"u"?!1:new URLSearchParams(window.location.search).get("debug")==="1"?!0:Et()?window.localStorage.getItem(Lt)==="1":!1}function kn(e){Et()&&window.localStorage.setItem(Lt,e?"1":"0")}function wn(e){return e.renderer instanceof ae.Renderer.Canvas.CanvasRenderer?"Canvas":e.renderer instanceof ae.Renderer.WebGL.WebGLRenderer?"WebGL":"Unbekannt"}function st(e,t,n){const o=yn(e),a=(n?o.find(l=>l.ownerKey===n):null)??null;return a!=null&&a.tags.mapId?a:o.filter(l=>l.tags.gameId===t).sort((l,p)=>p.updatedAtMs-l.updatedAtMs)[0]??a??null}function Sn(e,t){let n=xn(),o=!1,a=0,r=!1,l=!1,p=0,c=0,s="Bereit",g=[],i=0;const d=[],y=document.createElement("aside");fe(y),U(y,{position:"fixed",left:S.offset.edge,bottom:S.offset.edge,zIndex:S.zIndex.debug,maxWidth:"min(340px, calc(100vw - 24px))",pointerEvents:"none",display:n?"block":"none"});const v=Ee("dark");v.style.gap="8px",v.style.padding="12px 14px",v.style.boxShadow=S.shadow.card,v.style.color="var(--ink)",v.style.fontFamily="var(--font-mono)",v.style.pointerEvents="auto",y.appendChild(v);const x=document.createElement("strong");x.textContent="Debug",x.style.fontSize="13px",x.style.letterSpacing="0.08em",v.appendChild(x);const h=document.createElement("div");h.style.display="flex",h.style.gap="8px",h.style.flexWrap="wrap",v.appendChild(h);const w=document.createElement("button");w.type="button",w.style.padding="6px 10px",w.style.borderRadius="10px",w.style.border=S.border.subtle,w.style.background="var(--danger-soft)",w.style.color="var(--danger)",w.style.font="inherit",w.style.cursor="pointer",h.appendChild(w);const u=document.createElement("button");u.type="button",u.style.padding="6px 10px",u.style.borderRadius="10px",u.style.border=S.border.subtle,u.style.background="var(--accent-soft)",u.style.color="var(--accent-strong)",u.style.font="inherit",u.style.cursor="pointer",h.appendChild(u);const f=document.createElement("div");f.style.fontSize="11px",f.style.lineHeight="1.35",f.style.color="var(--accent-strong)",v.appendChild(f);const k=document.createElement("pre");k.style.margin="0",k.style.whiteSpace="pre-wrap",k.style.fontSize="16px",k.style.fontWeight="700",k.style.lineHeight="1.45",k.style.color="var(--ink-soft)",v.appendChild(k),document.body.appendChild(y);function E(L){for(;d.length>0&&L-d[0]>1e3;)d.shift();if(d.length<2)return d.length===1&&L-d[0]<=250?i:0;const P=d[0]??L,M=d[d.length-1]??L,O=Math.max(1,M-P);return(d.length-1)*1e3/O}function z(){const L=performance.now();d.push(L),i=E(L)}e.events.on(ae.Core.Events.POST_STEP,z);function A(){y.style.display=n?"block":"none"}function j(){return n||r||l}function H(){if(w.textContent=r?"Stop":"Record",w.disabled=l,u.textContent=l?"Speichern...":"Log sichern",u.disabled=l||g.length===0,w.style.opacity=l?"0.55":"1",u.style.opacity=u.disabled?"0.55":"1",r){const L=Math.max(0,performance.now()-p);f.textContent=`Aufnahme laeuft | ${g.length} Samples | ${(L/1e3).toFixed(1)} s`;return}f.textContent=s}async function $(){var q,te,ne,ee;if(l||g.length===0)return;l=!0,s="Speichere Log...",H();const L=t.getState(),P=e.scene.getScenes(!0)[0],M=st(e,((q=L.room)==null?void 0:q.selectedGameId)??null,(P==null?void 0:P.scene.key)??null),O=Date.now(),_={capturedAt:new Date(O).toISOString(),capturedAtMs:O,sourceKind:"host",source:"host-debug-overlay",roomCode:((te=L.room)==null?void 0:te.code)??null,gameId:((ne=L.room)==null?void 0:ne.selectedGameId)??null,sceneKey:(M==null?void 0:M.ownerKey)??(P==null?void 0:P.scene.key)??null,mapId:typeof(M==null?void 0:M.tags.mapId)=="string"?M.tags.mapId:null,renderer:wn(e),userAgent:navigator.userAgent,meta:{currentSceneKey:(P==null?void 0:P.scene.key)??null,viewportWidth:window.innerWidth,viewportHeight:window.innerHeight,devicePixelRatio:window.devicePixelRatio},sampleCount:g.length,durationMs:g.length>0?((ee=g[g.length-1])==null?void 0:ee.elapsedMs)??0:0,samples:g},J=await t.savePerfLog(_);l=!1,J.ok?(s=`Gespeichert: ${J.file??"Temp/perf-logs"}`,g=[],r=!1,p=0,c=0):s=`Fehler: ${J.error??"Log konnte nicht gespeichert werden."}`,H(),G()}function G(){var J,q,te;if(!j()||(i=E(performance.now()),k.textContent=`FPS ${i.toFixed(1)}`,!r))return;const L=t.getState(),P=e.scene.getScenes(!0)[0],M=L.game,O=st(e,((J=L.room)==null?void 0:J.selectedGameId)??null,(P==null?void 0:P.scene.key)??null),_=performance.now();_-c>=200&&(g.push({capturedAtMs:Date.now(),elapsedMs:_-p,fps:i,frameTimeMs:e.loop.delta,phase:(M==null?void 0:M.phase)??null,perfMetrics:yt(O),info:{sceneKey:(P==null?void 0:P.scene.key)??null,roomCode:((q=L.room)==null?void 0:q.code)??null,gameId:((te=L.room)==null?void 0:te.selectedGameId)??null}}),c=_,H())}function N(){if(o)return;const L=performance.now();j()&&L-a>=200&&(G(),a=L),window.requestAnimationFrame(N)}function D(L){if(L.repeat||L.key.toLowerCase()!=="d")return;const P=L.target,M=P==null?void 0:P.tagName;M==="INPUT"||M==="TEXTAREA"||M==="SELECT"||(P==null?void 0:P.isContentEditable)===!0||(n=!n,kn(n),A(),G())}return w.addEventListener("click",()=>{if(!l){if(r){r=!1,s=`${g.length} Samples bereit.`,H();return}g=[],r=!0,p=performance.now(),c=0,s="Aufnahme gestartet.",H(),G()}}),u.addEventListener("click",()=>{$()}),window.addEventListener("keydown",D),A(),H(),j()&&G(),window.requestAnimationFrame(N),()=>{o=!0,e.events.off(ae.Core.Events.POST_STEP,z),window.removeEventListener("keydown",D),y.remove()}}const Cn=5*6e4;function Rt(e){var t;return((t=e==null?void 0:e.currentRound)==null?void 0:t.phase)??(e==null?void 0:e.lifecycle)??null}function Ge(e){return!!(e!=null&&e.currentRound&&e.currentRound.phase!=="finished")}function zt(e){return!Ge(e)}const Ln={es:{showRules:"Ver reglas",shuffleTeams:"Mezclar equipos",reconnectingToRoom:"Se perdió la conexión. Reconectando con la sala…",connectionFailed:"No se pudo conectar con el servidor",tryAgainOffline:"Sin conexión. Vuelve a intentarlo.",tryAgainTimeout:"Sin respuesta. Vuelve a intentarlo.",shellKicker:"Elige un juego",shellTitle:"¿A qué jugamos?",shellSetupKicker:"Ajustes",shellStartRound:"Iniciar ronda",shellRoundRunning:"Ronda en curso",shellBackToCatalog:"Volver a los juegos",shellRosterEmpty:"Aún no hay nadie. Escanea el código para unirte.",roomExpiryTitle:"La sala cerrará pronto",roomExpiryExtend:"Ampliar 1 hora",roomExpiryExtending:"Ampliando…",roomExpiryExtended:"Se amplió la sala una hora.",roundPausedTitle:"Ronda en pausa",roundPausedByScreen:"El menú del anfitrión está abierto.",roundPausedHint:"La ronda se reanuda al cerrar el menú.",hostControlRequestTitle:"¿Ceder el control?",hostControlRequestHint:"La selección de juegos, el inicio de rondas y la gestión de jugadores pasan al celular.",hostControlAllow:"Permitir",hostControlDeny:"Rechazar",hostControlDelegatedTitle:"Control desde el celular",hostControlReclaim:"Recuperar el control",languageLabel:"Idioma",themeLabel:"Tema",themeLight:"Claro",themeDark:"Oscuro",phoneController:"Control desde el celular",showPhoneController:"Mostrar el control para celular",hide:"Ocultar",fullscreen:"Pantalla completa",exitFullscreen:"Salir de pantalla completa",fpsLabel:"FPS",musicVolumeLabel:"Música",soundEffectsVolumeLabel:"Efectos de sonido",hostControlsTitle:"Controles del anfitrión",hostControlsSubtitle:"Audio, video, idioma, jugadores",close:"Cerrar",noGame:"Sin juego",connected:"Conectado",waitingForRoom:"Esperando una sala",offline:"Sin conexión",connectionMissing:"Sin conexión",players:"Jugadores",selected:"Seleccionado",lobby:"Sala de espera",connectedShort:"conectado",noPlayersJoined:"Aún no se ha unido nadie.",noPlayersConnected:"Aún no hay jugadores conectados.",roomListPending:"La lista aparecerá cuando haya una sala.",moderationAllowed:"Puedes retirar jugadores antes o entre rondas.",moderationLocked:"No se puede retirar a un jugador durante una ronda.",ready:"listo",waiting:"en espera",reconnecting:"reconectando",notReady:"no está listo",kick:"Retirar",roomCode:"CÓDIGO DE SALA",join:"Unirse",lobbyTitle:"Sala de espera",lobbyPlayersTitle:"Jugadores en la sala",quickStartTitle:"Inicio rápido",gameSelectionFallback:"Selección de juegos",gameSelectRoundActiveSubtitle:"La lista de juegos está abierta. Puedes elegir e iniciar otro juego al terminar la ronda.",gameSelectAutoReadySubtitle:"Elige un juego con el mouse o una tecla numérica. La ronda empieza cuando todos estén listos.",gameSelectClassicSubtitle:"Elige un juego con el mouse o una tecla numérica. Pulsa la barra espaciadora para iniciar la ronda.",playerStatusTitle:"Estado de los jugadores",noActiveGameTitle:"No hay un juego activo",noActiveGameSelectLine:"Elige una tarjeta de juego.",noActiveGameRoundActiveLine:"Cuando termine la ronda, podrás elegir otro juego aquí.",noActiveGameStartLine:"Según el juego, la ronda empieza cuando todos estén listos o al pulsar la barra espaciadora.",activeRoundLockedLine:"Podrás elegir otro juego cuando termine la ronda.",setupChoicePendingLine:"Todos deben hacer su selección primero.",autoReadyLine:"Todos deben indicar en su celular que están listos.",spaceStartLine:"Pulsa la barra espaciadora para empezar cuando haya suficientes jugadores.",setupControlsLine:"Puedes configurar las opciones de este juego aquí.",afterRoundSwitchLine:"Al terminar la ronda, podrás cambiar de juego.",autoStartsWhenReadyLine:"La ronda empieza automáticamente cuando todos estén listos.",readyVisibleLine:"Aquí puedes ver quién está listo y el estado de la ronda.",setupFollowsTitle:"Siguiente paso: ajustes",readyToStartTitle:"Todo listo para empezar",backToMenu:"Volver al menú",backToMenuShort:"Menú",gameLobbySubtitle:"Configuren la ronda y empiecen juntos.",gameLobbySetupTitle:"Ajustes de la ronda",characterSelecting:"Eligiendo personaje",errorLabel:"Error",roomPrefix:"Sala",hostCreatingRoom:"Creando sala…",hostConnecting:"Conectando con el servidor…",scanQr:"Escanea el código QR o abre el enlace en tu celular",hostPageHint:"Abre el enlace del control o escanea el código QR con el celular.",serverOnline:"Servidor conectado",serverOffline:"Servidor desconectado",readyNextTitle:"Listos para la siguiente ronda",shellNeedsPlayers:e=>`Faltan ${e} jugadores.`,shellReadyCount:(e,t)=>`${e} de ${t} listos`,roomExpiryBody:e=>`La sala cerrará en unos ${e} minutos.`,roomExpiryCountdown:e=>`La sala cerrará en ${e}.`,roundPausedByPlayer:e=>`${e} abrió el menú del anfitrión.`,hostControlRequestBody:e=>`${e} quiere tomar el control.`,hostControlDelegatedBody:e=>`${e} tiene el control.`,playerRange:(e,t)=>`${e}–${t} jugadores`,kickPlayer:e=>`Retirar a ${e}`,playersConnected:(e,t)=>`Jugadores conectados: ${e}/${t}`,morePlayers:e=>`+${e} jugadores`,quickStartLines:["Elige un juego con el mouse o una tecla numérica.","La ronda empieza automáticamente o con la barra espaciadora."],lifecycle:e=>({lobby:"Sala de espera",game_selected:"Juego seleccionado",round_intro:"Introducción",countdown:"Cuenta regresiva",playing:"En juego",locked:"Cerrada",result:"Resultado",scoreboard:"Clasificación",finished:"Terminada"})[e]??e},fr:{showRules:"Voir les règles",shuffleTeams:"Mélanger les équipes",reconnectingToRoom:"Connexion perdue. Reconnexion à la salle…",connectionFailed:"Impossible de se connecter au serveur",tryAgainOffline:"Pas de connexion. Réessayez.",tryAgainTimeout:"Pas de réponse. Réessayez.",shellKicker:"Choisissez un jeu",shellTitle:"À quoi joue-t-on ?",shellSetupKicker:"Paramètres",shellStartRound:"Lancer la manche",shellRoundRunning:"Manche en cours",shellBackToCatalog:"Retour aux jeux",shellRosterEmpty:"Il n’y a encore personne. Scannez le code pour rejoindre la salle.",roomExpiryTitle:"La salle va bientôt fermer",roomExpiryExtend:"Prolonger d’une heure",roomExpiryExtending:"Prolongation…",roomExpiryExtended:"La salle a été prolongée d’une heure.",roundPausedTitle:"Manche en pause",roundPausedByScreen:"Le menu de l’hôte est ouvert.",roundPausedHint:"La manche reprendra à la fermeture du menu.",hostControlRequestTitle:"Passer les commandes ?",hostControlRequestHint:"Le choix du jeu, le lancement des manches et la gestion des joueurs passent sur le téléphone.",hostControlAllow:"Autoriser",hostControlDeny:"Refuser",hostControlDelegatedTitle:"Le téléphone a les commandes",hostControlReclaim:"Reprendre les commandes",languageLabel:"Langue",themeLabel:"Thème",themeLight:"Clair",themeDark:"Sombre",phoneController:"Manette sur téléphone",showPhoneController:"Afficher la manette sur téléphone",hide:"Masquer",fullscreen:"Plein écran",exitFullscreen:"Quitter le plein écran",fpsLabel:"IPS",musicVolumeLabel:"Musique",soundEffectsVolumeLabel:"Effets sonores",hostControlsTitle:"Commandes de l’hôte",hostControlsSubtitle:"Son, image, langue, joueurs",close:"Fermer",noGame:"Aucun jeu",connected:"Connecté",waitingForRoom:"En attente d’une salle",offline:"Hors ligne",connectionMissing:"Connexion indisponible",players:"Joueurs",selected:"Sélectionné",lobby:"Salle d’attente",connectedShort:"connecté",noPlayersJoined:"Personne n’a encore rejoint la salle.",noPlayersConnected:"Aucun joueur connecté pour l’instant.",roomListPending:"La liste apparaît dès qu’une salle est ouverte.",moderationAllowed:"Les joueurs peuvent être retirés avant ou entre les manches.",moderationLocked:"Impossible de retirer un joueur pendant une manche.",ready:"prêt",waiting:"en attente",reconnecting:"reconnexion",notReady:"pas prêt",kick:"Retirer",roomCode:"CODE DE LA SALLE",join:"Rejoindre",lobbyTitle:"Salle d’attente",lobbyPlayersTitle:"Joueurs dans la salle",quickStartTitle:"Démarrage rapide",gameSelectionFallback:"Choix du jeu",gameSelectRoundActiveSubtitle:"Le catalogue est ouvert. Attendez la fin de la manche pour choisir et lancer un autre jeu.",gameSelectAutoReadySubtitle:"Choisissez un jeu à la souris ou avec une touche numérique. La manche commence quand tout le monde est prêt.",gameSelectClassicSubtitle:"Choisissez un jeu à la souris ou avec une touche numérique. Appuyez sur Espace pour lancer la manche.",playerStatusTitle:"État des joueurs",noActiveGameTitle:"Aucun jeu en cours",noActiveGameSelectLine:"Choisissez une carte de jeu.",noActiveGameRoundActiveLine:"Vous pourrez choisir un autre jeu ici à la fin de la manche.",noActiveGameStartLine:"Selon le jeu, la manche commence quand tout le monde est prêt ou à l’appui sur Espace.",activeRoundLockedLine:"Vous pourrez choisir un autre jeu à la fin de la manche.",setupChoicePendingLine:"Chaque joueur doit d’abord faire son choix.",autoReadyLine:"Chaque joueur doit se déclarer prêt sur son téléphone.",spaceStartLine:"Appuyez sur Espace pour commencer dès qu’il y a assez de joueurs.",setupControlsLine:"Vous pouvez régler les options du jeu ici.",afterRoundSwitchLine:"Vous pourrez changer de jeu à la fin de la manche.",autoStartsWhenReadyLine:"La manche démarre automatiquement quand tout le monde est prêt.",readyVisibleLine:"Vous pouvez voir ici qui est prêt et où en est la manche.",setupFollowsTitle:"Étape suivante : réglages",readyToStartTitle:"Tout est prêt pour démarrer",backToMenu:"Retour au menu",backToMenuShort:"Menu",gameLobbySubtitle:"Réglez la manche et démarrez ensemble.",gameLobbySetupTitle:"Réglages de la manche",characterSelecting:"Choisit un personnage",errorLabel:"Erreur",roomPrefix:"Salle",hostCreatingRoom:"Création de la salle…",hostConnecting:"Connexion au serveur…",scanQr:"Scannez le code QR ou ouvrez le lien sur votre téléphone",hostPageHint:"Ouvrez le lien de la manette ou scannez le code QR avec votre téléphone.",serverOnline:"Serveur en ligne",serverOffline:"Serveur hors ligne",readyNextTitle:"Prêts pour la prochaine manche",shellNeedsPlayers:e=>`Joueurs manquants : ${e}.`,shellReadyCount:(e,t)=>`${e} prêts sur ${t}`,roomExpiryBody:e=>`La salle fermera dans environ ${e} minutes.`,roomExpiryCountdown:e=>`La salle fermera dans ${e}.`,roundPausedByPlayer:e=>`${e} a ouvert le menu de l’hôte.`,hostControlRequestBody:e=>`${e} souhaite prendre les commandes.`,hostControlDelegatedBody:e=>`${e} a les commandes.`,playerRange:(e,t)=>`${e} à ${t} joueurs`,kickPlayer:e=>`Retirer ${e}`,playersConnected:(e,t)=>`Joueurs connectés : ${e}/${t}`,morePlayers:e=>`+${e} joueurs`,quickStartLines:["Choisissez un jeu à la souris ou avec une touche numérique.","La manche commence automatiquement ou avec Espace."],lifecycle:e=>({lobby:"Salle d’attente",game_selected:"Jeu choisi",round_intro:"Présentation",countdown:"Compte à rebours",playing:"En jeu",locked:"Verrouillée",result:"Résultat",scoreboard:"Classement",finished:"Terminée"})[e]??e},"pt-BR":{showRules:"Ver regras",shuffleTeams:"Embaralhar equipes",reconnectingToRoom:"Conexão perdida. Reconectando à sala…",connectionFailed:"Não foi possível conectar ao servidor",tryAgainOffline:"Sem conexão. Tente novamente.",tryAgainTimeout:"Sem resposta. Tente novamente.",shellKicker:"Escolha um jogo",shellTitle:"O que vamos jogar?",shellSetupKicker:"Configurações",shellStartRound:"Iniciar rodada",shellRoundRunning:"Rodada em andamento",shellBackToCatalog:"Voltar aos jogos",shellRosterEmpty:"Ainda não há ninguém. Escaneie o código para entrar.",roomExpiryTitle:"A sala vai fechar em breve",roomExpiryExtend:"Prorrogar por 1 hora",roomExpiryExtending:"Prorrogando…",roomExpiryExtended:"A sala foi prorrogada por uma hora.",roundPausedTitle:"Rodada pausada",roundPausedByScreen:"O menu do anfitrião está aberto.",roundPausedHint:"A rodada continua quando o menu for fechado.",hostControlRequestTitle:"Transferir o controle?",hostControlRequestHint:"A seleção de jogos, o início das rodadas e a lista de jogadores passam para o celular.",hostControlAllow:"Permitir",hostControlDeny:"Recusar",hostControlDelegatedTitle:"Controle pelo celular",hostControlReclaim:"Retomar o controle",languageLabel:"Idioma",themeLabel:"Tema",themeLight:"Claro",themeDark:"Escuro",phoneController:"Controle pelo celular",showPhoneController:"Mostrar controle pelo celular",hide:"Ocultar",fullscreen:"Tela cheia",exitFullscreen:"Sair da tela cheia",fpsLabel:"FPS",musicVolumeLabel:"Música",soundEffectsVolumeLabel:"Efeitos sonoros",hostControlsTitle:"Controles do anfitrião",hostControlsSubtitle:"Áudio, vídeo, idioma, jogadores",close:"Fechar",noGame:"Nenhum jogo",connected:"Conectado",waitingForRoom:"Aguardando uma sala",offline:"Offline",connectionMissing:"Sem conexão",players:"Jogadores",selected:"Selecionado",lobby:"Sala de espera",connectedShort:"conectado",noPlayersJoined:"Ninguém entrou ainda.",noPlayersConnected:"Ainda não há jogadores conectados.",roomListPending:"A lista aparece assim que uma sala for criada.",moderationAllowed:"Você pode remover jogadores antes ou entre rodadas.",moderationLocked:"Não é possível remover jogadores durante uma rodada.",ready:"pronto",waiting:"aguardando",reconnecting:"reconectando",notReady:"não está pronto",kick:"Remover",roomCode:"CÓDIGO DA SALA",join:"Entrar",lobbyTitle:"Sala de espera",lobbyPlayersTitle:"Jogadores na sala",quickStartTitle:"Início rápido",gameSelectionFallback:"Seleção de jogos",gameSelectRoundActiveSubtitle:"O catálogo está aberto. Aguarde o fim da rodada para escolher e iniciar outro jogo.",gameSelectAutoReadySubtitle:"Escolha um jogo com o mouse ou uma tecla numérica. A rodada começa quando todos estiverem prontos.",gameSelectClassicSubtitle:"Escolha um jogo com o mouse ou uma tecla numérica. Pressione Espaço para iniciar a rodada.",playerStatusTitle:"Status dos jogadores",noActiveGameTitle:"Nenhum jogo em andamento",noActiveGameSelectLine:"Escolha um cartão de jogo.",noActiveGameRoundActiveLine:"Você pode escolher outro jogo aqui quando a rodada terminar.",noActiveGameStartLine:"Dependendo do jogo, a rodada começa quando todos estiverem prontos ou ao pressionar Espaço.",activeRoundLockedLine:"Você poderá escolher outro jogo quando a rodada terminar.",setupChoicePendingLine:"Todos precisam fazer sua escolha primeiro.",autoReadyLine:"Todos precisam confirmar no celular que estão prontos.",spaceStartLine:"Pressione Espaço para começar assim que houver jogadores suficientes.",setupControlsLine:"Você pode ajustar as opções do jogo aqui.",afterRoundSwitchLine:"Você pode trocar de jogo quando a rodada terminar.",autoStartsWhenReadyLine:"A rodada começa automaticamente quando todos estiverem prontos.",readyVisibleLine:"Acompanhe aqui quem está pronto e o status da rodada.",setupFollowsTitle:"Próxima etapa: configurações",readyToStartTitle:"Tudo pronto para começar",backToMenu:"Voltar ao menu",backToMenuShort:"Menu",gameLobbySubtitle:"Configurem a rodada e comecem juntos.",gameLobbySetupTitle:"Configuração da rodada",characterSelecting:"Escolhendo personagem",errorLabel:"Erro",roomPrefix:"Sala",hostCreatingRoom:"Criando sala…",hostConnecting:"Conectando ao servidor…",scanQr:"Escaneie o código QR ou abra o link no celular",hostPageHint:"Abra o link do controle ou escaneie o código QR com o celular.",serverOnline:"Servidor online",serverOffline:"Servidor offline",readyNextTitle:"Prontos para a próxima rodada",shellNeedsPlayers:e=>`Faltam ${e} jogadores.`,shellReadyCount:(e,t)=>`${e} de ${t} prontos`,roomExpiryBody:e=>`A sala fecha em cerca de ${e} minutos.`,roomExpiryCountdown:e=>`A sala fecha em ${e}.`,roundPausedByPlayer:e=>`${e} abriu o menu do anfitrião.`,hostControlRequestBody:e=>`${e} quer assumir o controle.`,hostControlDelegatedBody:e=>`${e} está no controle.`,playerRange:(e,t)=>`${e}–${t} jogadores`,kickPlayer:e=>`Remover ${e}`,playersConnected:(e,t)=>`Jogadores conectados: ${e}/${t}`,morePlayers:e=>`+${e} jogadores`,quickStartLines:["Escolha um jogo com o mouse ou uma tecla numérica.","A rodada começa automaticamente ou com a tecla Espaço."],lifecycle:e=>({lobby:"Sala de espera",game_selected:"Jogo selecionado",round_intro:"Introdução",countdown:"Contagem regressiva",playing:"Em jogo",locked:"Bloqueada",result:"Resultado",scoreboard:"Classificação",finished:"Encerrada"})[e]??e}},Pt="open-party-lab.host-language";function Tt(){if(typeof window>"u"||typeof window.localStorage>"u")return"en";const e=window.localStorage.getItem(Pt);return e?$e(e):"en"}function Ce(e){typeof window>"u"||typeof window.localStorage>"u"||window.localStorage.setItem(Pt,e)}const En={de:{showRules:"Regeln anzeigen",shuffleTeams:"Teams neu mischen",reconnectingToRoom:"Verbindung unterbrochen. Dein Raum wird automatisch wieder verbunden…",connectionFailed:"Verbindung zum Server fehlgeschlagen",tryAgainOffline:"Keine Verbindung. Bitte erneut versuchen.",tryAgainTimeout:"Keine Antwort. Bitte erneut versuchen.",shellKicker:"Spiel waehlen",shellTitle:"Was spielen wir?",shellSetupKicker:"Einstellungen",shellStartRound:"Runde starten",shellRoundRunning:"Runde laeuft",shellBackToCatalog:"Zur Auswahl",shellRosterEmpty:"Noch niemand da. Code scannen zum Beitreten.",shellNeedsPlayers:e=>e===1?"Es fehlt noch 1 Spieler.":`Es fehlen noch ${e} Spieler.`,shellReadyCount:(e,t)=>`${e} von ${t} bereit`,roomExpiryTitle:"Raum laeuft bald ab",roomExpiryBody:e=>`Dieser Raum wird in etwa ${e} Minuten geschlossen.`,roomExpiryExtend:"Um 1 Stunde verlaengern",roomExpiryExtending:"Verlaengere...",roomExpiryExtended:"Raum um eine Stunde verlängert.",roomExpiryCountdown:e=>`Dieser Raum wird in ${e} geschlossen.`,roundPausedTitle:"Runde angehalten",roundPausedByPlayer:e=>`${e} hat das Host-Menue geoeffnet.`,roundPausedByScreen:"Das Host-Menue ist geoeffnet.",roundPausedHint:"Es geht weiter, sobald das Menue geschlossen wird.",hostControlRequestTitle:"Steuerung uebernehmen?",hostControlRequestBody:e=>`${e} moechte den Host steuern.`,hostControlRequestHint:"Spielauswahl, Rundenstart und Spielerverwaltung wandern aufs Handy.",hostControlAllow:"Erlauben",hostControlDeny:"Ablehnen",hostControlDelegatedTitle:"Handy steuert",hostControlDelegatedBody:e=>`${e} steuert den Host.`,hostControlReclaim:"Zurueckholen",languageLabel:"Sprache",themeLabel:"Design",themeLight:"Hell",themeDark:"Dunkel",phoneController:"Handy-Controller",showPhoneController:"Handy-Controller anzeigen",hide:"Verstecken",fullscreen:"Vollbild",exitFullscreen:"Vollbild beenden",fpsLabel:"FPS",musicVolumeLabel:"Musik",soundEffectsVolumeLabel:"Soundeffekte",hostControlsTitle:"Host-Steuerung",hostControlsSubtitle:"Audio, Bild, Sprache, Spieler",close:"Schliessen",noGame:"Kein Spiel",connected:"Verbunden",waitingForRoom:"Warte auf Raum",offline:"Offline",connectionMissing:"Verbindung fehlt",players:"Spieler",playerRange:(e,t)=>`${e}-${t} Spieler`,selected:"Ausgewaehlt",lobby:"Lobby",connectedShort:"verbunden",noPlayersJoined:"Noch keine Spieler beigetreten.",noPlayersConnected:"Noch keine Spieler verbunden.",roomListPending:"Sobald ein Raum da ist, erscheint die Liste hier.",moderationAllowed:"Spieler koennen im Lobby- oder Zwischenrunden-Zustand entfernt werden.",moderationLocked:"Waehrend einer aktiven Runde ist Kicken gesperrt.",ready:"bereit",waiting:"wartet",reconnecting:"verbindet neu",notReady:"nicht bereit",kick:"Kicken",kickPlayer:e=>`Spieler ${e} kicken`,roomCode:"RAUMCODE",join:"Join",lobbyTitle:"Party Lobby",lobbyPlayersTitle:"Spieler in der Lobby",quickStartTitle:"Schnellstart",quickStartLines:["Klick oder Zahlentaste waehlt ein Spiel.","Start danach automatisch oder mit SPACE."],gameSelectionFallback:"Spielauswahl",gameSelectRoundActiveSubtitle:"Die Spieluebersicht ist offen. Solange eine Runde laeuft, bleiben Auswahl und Start gesperrt.",gameSelectAutoReadySubtitle:"Spiel per Maus oder Zahlentaste wechseln. Ready-basierte Runden starten automatisch.",gameSelectClassicSubtitle:"Spiel per Maus oder Zahlentaste wechseln. Standard-Runden starten mit SPACE.",playerStatusTitle:"Spielerstatus",noActiveGameTitle:"Noch kein Spiel aktiv",noActiveGameSelectLine:"Waehle oben eine Spielkarte aus.",noActiveGameRoundActiveLine:"Die aktuelle Runde laeuft noch. Nach dem Ende kannst du hier wieder ein neues Spiel waehlen.",noActiveGameStartLine:"Danach startet die Runde je nach Spiel automatisch ueber Bereitschaft oder klassisch mit SPACE.",playersConnected:(e,t)=>`Spieler verbunden: ${e}/${t}`,activeRoundLockedLine:"Aktive Runde laeuft gerade. Die Auswahl bleibt sichtbar, ist aber bis zum Rundenende gesperrt.",setupChoicePendingLine:"Alle Spieler muessen zuerst ihre Auswahl treffen.",autoReadyLine:"Alle Spieler muessen am Handy bereit sein.",spaceStartLine:"SPACE startet die Runde, sobald genug Spieler verbunden sind.",setupControlsLine:"Dieses Spiel hat Setup-Optionen, die direkt hier gesetzt werden.",afterRoundSwitchLine:"Nach dem Rundenende kannst du hier wieder frei umschalten.",autoStartsWhenReadyLine:"Sobald alle wieder bereit sind, startet die Runde automatisch.",readyVisibleLine:"Bereitschaft und Startstatus bleiben hier sichtbar.",setupFollowsTitle:"Setup folgt",readyToStartTitle:"Startbereit",backToMenu:"Zum Hauptmenue",backToMenuShort:"Menue",gameLobbySubtitle:"Stellt die Runde ein und startet gemeinsam.",gameLobbySetupTitle:"Rundeneinstellungen",characterSelecting:"Charakter waehlt noch",morePlayers:e=>`+${e} weitere Spieler`,errorLabel:"Fehler",roomPrefix:"Raum",hostCreatingRoom:"Raum wird erstellt ...",hostConnecting:"Verbinde Host mit Server ...",scanQr:"QR scannen oder Link am Handy oeffnen",hostPageHint:"Am Handy immer den angezeigten Controller-Link oder QR-Code verwenden.",serverOnline:"Server online",serverOffline:"Server offline",readyNextTitle:"Bereit fuer die naechste Runde",lifecycle:e=>e},en:{showRules:"Szabályok",shuffleTeams:"Csapatok keverése",reconnectingToRoom:"Megszakadt a kapcsolat. Automatikus újracsatlakozás…",connectionFailed:"Nem sikerült csatlakozni a szerverhez",tryAgainOffline:"Nincs kapcsolat. Próbáld újra.",tryAgainTimeout:"Nincs válasz. Próbáld újra.",shellKicker:"Válassz játékot",shellTitle:"Mit játsszunk?",shellSetupKicker:"Beállítások",shellStartRound:"Kör indítása",shellRoundRunning:"A kör fut",shellBackToCatalog:"Vissza a játékokhoz",shellRosterEmpty:"Még nincs itt senki. Olvassátok be a QR-kódot!",shellNeedsPlayers:e=>`Még ${e} játékos kell.`,shellReadyCount:(e,t)=>`${e} / ${t} kész`,roomExpiryTitle:"A szoba hamarosan lejár",roomExpiryBody:e=>`Ez a szoba kb. ${e} perc múlva bezár.`,roomExpiryExtend:"Hosszabbítás +1 órával",roomExpiryExtending:"Hosszabbítás...",roomExpiryExtended:"Szoba meghosszabbítva 1 órával.",roomExpiryCountdown:e=>`A szoba ${e} múlva bezár.`,roundPausedTitle:"Kör szüneteltetve",roundPausedByPlayer:e=>`${e} megnyitotta a host menüt.`,roundPausedByScreen:"A host menü nyitva van.",roundPausedHint:"A játék folytatódik, amint bezárják a menüt.",hostControlRequestTitle:"Átadod az irányítást?",hostControlRequestBody:e=>`${e} szeretné irányítani a TV-t.`,hostControlRequestHint:"A játékválasztás, körindítás és játékoslista átkerül a telefonjára.",hostControlAllow:"Engedélyezés",hostControlDeny:"Elutasítás",hostControlDelegatedTitle:"Telefonos irányítás aktív",hostControlDelegatedBody:e=>`${e} irányítja a TV-t.`,hostControlReclaim:"Visszavétel",languageLabel:"Nyelv",themeLabel:"Téma",themeLight:"Világos",themeDark:"Sötét",phoneController:"Telefonos kontroller",showPhoneController:"Telefonos kontroller mutatása",hide:"Elrejtés",fullscreen:"Teljes képernyő",exitFullscreen:"Kilépés a teljes képernyőből",fpsLabel:"FPS",musicVolumeLabel:"Zene",soundEffectsVolumeLabel:"Hangeffektek",hostControlsTitle:"Host beállítások",hostControlsSubtitle:"Hang, kép, nyelv, játékosok",close:"Bezárás",noGame:"Nincs játék",connected:"Csatlakozva",waitingForRoom:"Várakozás a szobára",offline:"Offline",connectionMissing:"Nincs kapcsolat",players:"Játékosok",playerRange:(e,t)=>`${e}-${t} játékos`,selected:"Kiválasztva",lobby:"Váróterem",connectedShort:"csatlakozva",noPlayersJoined:"Még nem csatlakozott senki.",noPlayersConnected:"Még nincs csatlakozott játékos.",roomListPending:"A játékoslista a szoba létrejötte után jelenik meg.",moderationAllowed:"Játékosok eltávolíthatók a váróteremben vagy körök között.",moderationLocked:"Aktív kör közben nem lehet játékost kirúgni.",ready:"kész",waiting:"várakozik",reconnecting:"újracsatlakozik",notReady:"nincs kész",kick:"Kirúgás",kickPlayer:e=>`${e} eltávolítása`,roomCode:"SZOBAKÓD",join:"Csatlakozás",lobbyTitle:"Buli Váróterem",lobbyPlayersTitle:"Játékosok a szobában",quickStartTitle:"Gyors indítás",quickStartLines:["Kattints vagy nyomj számgombot egy játék kiválasztásához.","Ezután automatikusan vagy SPACE-szel indul a kör."],gameSelectionFallback:"Játékválasztó",gameSelectRoundActiveSubtitle:"A játéklista nyitva van. Kör közben a választás és az indítás zárolva van.",gameSelectAutoReadySubtitle:"Válassz játékot egérrel vagy számgombokkal. A kör automatikusan indul, ha mindenki kész.",gameSelectClassicSubtitle:"Válassz játékot egérrel vagy számgombokkal. Indítás SPACE-szel.",playerStatusTitle:"Játékos állapot",noActiveGameTitle:"Nincs aktív játék",noActiveGameSelectLine:"Válassz egy játékkártyát fent.",noActiveGameRoundActiveLine:"A jelenlegi kör még fut. Amint véget ér, választhatsz új játékot.",noActiveGameStartLine:"Ezután a kör automatikusan vagy SPACE gombbal indul.",playersConnected:(e,t)=>`Csatlakozva: ${e}/${t}`,activeRoundLockedLine:"Aktív kör fut. A választó látható marad, de a kör végéig zárolt.",setupChoicePendingLine:"Minden játékosnak választania kell először.",autoReadyLine:"Minden játékosnak Kész-re kell nyomnia a telefonján.",spaceStartLine:"A SPACE elindítja a kört, ha elég játékos van.",setupControlsLine:"Ennél a játéknál itt állíthatók be a kör részletei.",afterRoundSwitchLine:"A kör végén újra szabadon válthatsz játékot.",autoStartsWhenReadyLine:"Amint mindenki újra kész, a kör automatikusan indul.",readyVisibleLine:"A készültségi állapot itt követhető.",setupFollowsTitle:"Következő: Beállítások",readyToStartTitle:"Indulásra kész",backToMenu:"Vissza a menübe",backToMenuShort:"Menü",gameLobbySubtitle:"Állítsátok be a kört és indulhat a játék!",gameLobbySetupTitle:"Kör beállításai",characterSelecting:"Karakterválasztás",morePlayers:e=>`+${e} további játékos`,errorLabel:"Hiba",roomPrefix:"Szoba",hostCreatingRoom:"Szoba létrehozása ...",hostConnecting:"Csatlakozás a szerverhez ...",scanQr:"Olvasd be a QR-kódot vagy nyisd meg a linket telefonon",hostPageHint:"Telefonon mindig a kijelzett kontroller linket vagy QR-kódot használd.",serverOnline:"Szerver online",serverOffline:"Szerver offline",readyNextTitle:"Készen a következő körre",lifecycle:e=>{switch(e){case"lobby":return"váróterem";case"game_selected":return"kiválasztva";case"round_intro":return"bevezető";case"countdown":return"visszaszámlálás";case"playing":return"játékban";case"locked":return"zárolva";case"result":return"eredmény";case"scoreboard":return"ranglista";case"finished":return"vége";default:return e}}},...Ln};function F(e){return En[$e(e)]}const At={...nn},Rn=new Set(["round_intro","countdown","playing","locked","result","scoreboard","finished"]);function zn(e){return e?At[e]??null:null}function Mt(e){if(!e.room)return{kind:"boot"};if(e.sceneOverride==="catalog")return{kind:"shell"};const t=Rt(e.room),n=zn(e.room.selectedGameId);return t&&n&&Rn.has(t)?{kind:"game",game:n}:{kind:"shell"}}function Pn(e){return(e==null?void 0:e.roundCompletionMode)==="wait_for_ready"}const it="opl-shell-styles",Tn=`
.opl-rules-preview { padding: 12px 16px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); line-height: 1.5; }
.opl-rules-preview summary { cursor: pointer; font-weight: 700; padding: 6px 0; }
.opl-rules-preview h3 { margin: 16px 0 6px; }
.opl-rules-preview ul { margin: 0; padding-left: 22px; }
.opl-shell {
  position: fixed;
  inset: 0;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  font-family: var(--font-body);
  color: var(--ink);
  background:
    radial-gradient(120% 90% at 12% -10%, color-mix(in srgb, var(--accent) 9%, transparent), transparent 60%),
    radial-gradient(100% 80% at 100% 110%, color-mix(in srgb, var(--amber) 12%, transparent), transparent 62%),
    var(--paper);
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
  overflow: hidden;
  z-index: 30;
}

.opl-shell[hidden] { display: none; }

.opl-shell *,
.opl-shell *::before,
.opl-shell *::after { box-sizing: border-box; }

/*
 * The button reset is wrapped in :where() so it carries no specificity of its
 * own. Written as a plain descendant selector it outranks every single-class
 * component rule below and silently strips their background, border and shadow
 * — which is exactly what it did until a screenshot showed the tiles had no
 * card edges at all.
 */
.opl-shell :where(button) {
  font: inherit;
  color: inherit;
  cursor: pointer;
  border: none;
  background: none;
  touch-action: manipulation;
}

.opl-shell :focus-visible {
  outline: 3px solid var(--accent-strong);
  outline-offset: 2px;
  box-shadow: none;
}

/* ---------- left dock ---------- */

.opl-dock {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  width: 76px;
  padding: 20px 0;
  background: var(--surface);
  border-right: 1px solid var(--line);
}

.opl-brand {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 13px;
  background: var(--accent);
  color: var(--on-accent);
  font-family: var(--font-display);
  font-size: 14px;
  letter-spacing: 0.5px;
}

.opl-dock-rule {
  width: 26px;
  height: 1px;
  background: var(--line);
  margin: 4px 0;
}

.opl-dock-spacer { flex: 1; }

.opl-dock-button {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 13px;
  color: var(--muted);
  transition: background 150ms ease, color 150ms ease, transform 150ms ease;
}

.opl-dock-button:hover {
  background: var(--surface-muted);
  color: var(--ink);
  transform: translateY(-1px);
}

.opl-dock-button[aria-pressed="true"] {
  background: var(--accent-soft);
  color: var(--accent-strong);
}

/* ---------- centre column ---------- */

.opl-main {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 26px 30px 24px;
  overflow: hidden;
}

.opl-kicker {
  margin: 0;
  font-size: 11px;
  letter-spacing: 2.4px;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--muted) 76%, var(--amber));
}

.opl-title {
  margin: 2px 0 18px;
  font-family: var(--font-display);
  font-size: clamp(24px, 2.4vw, 38px);
  font-weight: 400;
  line-height: 1.15;
}

/* The scroll container. The settings card and the shelf are siblings inside it
   so neither can constrain the other's height. */
.opl-board {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-height: 0;
  overflow-y: auto;
  padding: 2px 4px 8px 0;
  scrollbar-width: thin;
  scrollbar-color: var(--line-strong) transparent;
}

.opl-board::-webkit-scrollbar { width: 8px; }
.opl-board::-webkit-scrollbar-thumb {
  background: var(--line-strong);
  border-radius: 99px;
}

.opl-catalog {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
  gap: 14px;
  align-content: start;
}

/* ---------- game tile ---------- */

.opl-tile {
  padding: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  text-align: left;
  overflow: hidden;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 16px;
  box-shadow: var(--shadow-card);
  transition: transform 160ms ease, border-color 160ms ease, box-shadow 160ms ease;
}

.opl-tile:hover:not(.is-open) {
  transform: translateY(-3px);
  border-color: color-mix(in srgb, var(--tile-accent, var(--accent)) 55%, var(--line));
  box-shadow: var(--shadow-panel);
}

.opl-tile-art {
  border-radius: 15px 15px 0 0;
  overflow: hidden;
  width: 100%;
  flex: none;
  display: grid;
  place-items: center;
  height: 92px;
  background: var(--tile-tint, var(--accent-soft));
  color: var(--tile-accent, var(--accent-strong));
  border-bottom: 1px solid color-mix(in srgb, var(--tile-accent, var(--accent)) 20%, transparent);
}

.opl-glyph-img { display: block; }

.opl-tile-body {
  display: block;
  padding: 10px 12px 12px;
}

.opl-tile-eyebrow {
  display: block;
  margin: 0;
  font-size: 10px;
  letter-spacing: 1.6px;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--tile-accent, var(--muted)) 45%, var(--ink));
}

.opl-tile-name {
  display: block;
  margin: 2px 0 0;
  font-size: 15px;
  font-weight: 500;
  line-height: 1.25;
  /* Two lines' worth, so a wrapping title does not make the row ragged. */
  min-height: 2.5em;
}

.opl-tile-meta {
  display: flex;
  align-items: center;
  gap: 5px;
  margin: 3px 0 0;
  font-size: 12px;
  color: var(--muted);
}

.opl-tile-meta svg { flex: none; }

/* ---------- the setup card ---------- */

/*
 * The settings card for the selected game.
 *
 * It borrows the tile's look but not its structure: no art band — a full-width
 * strip of colour above a form is a lot of empty colour — so the glyph shrinks
 * to a badge beside the title and the space goes to the controls.
 */
.opl-open-card {
  flex: none;
  background: var(--surface);
  border: 1px solid var(--tile-accent, var(--accent));
  border-radius: 16px;
  box-shadow: var(--shadow-panel);
}

.opl-setup {
  display: grid;
  gap: 14px;
  padding: 16px;
}

.opl-setup-head {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.opl-setup-badge {
  display: grid;
  place-items: center;
  flex: none;
  width: 56px;
  height: 56px;
  border-radius: 15px;
  background: var(--tile-tint, var(--accent-soft));
  color: var(--tile-accent, var(--accent-strong));
}

.opl-setup-title { flex: 1; min-width: 0; }

.opl-setup-desc {
  margin: 6px 0 0;
  max-width: 62ch;
  font-size: 13px;
  line-height: 1.55;
  color: var(--ink-soft);
}

.opl-back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: none;
  padding: 7px 13px 7px 9px;
  font-size: 13px;
  color: var(--ink-soft);
  background: var(--surface-muted);
  border: 1px solid var(--line);
  border-radius: 99px;
  transition: background 140ms ease, color 140ms ease;
}

.opl-back:hover {
  background: var(--paper-deep);
  color: var(--ink);
}

/* justify-items keeps the stepper at its natural width instead of letting the
   grid stretch it across the whole card. */
.opl-field {
  display: grid;
  gap: 7px;
  justify-items: start;
}

.opl-field-label {
  margin: 0;
  font-size: 11px;
  letter-spacing: 1.4px;
  text-transform: uppercase;
  color: var(--muted);
}

.opl-field-hint {
  margin: 0;
  font-size: 12px;
  color: var(--muted);
}

.opl-options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.opl-option {
  padding: 9px 15px;
  font-size: 13px;
  background: var(--surface-muted);
  border: 1px solid var(--line);
  border-radius: 11px;
  transition: background 140ms ease, border-color 140ms ease, color 140ms ease;
}

.opl-option:hover:not(:disabled) {
  border-color: var(--line-strong);
  background: var(--paper-deep);
}

.opl-option[aria-pressed="true"] {
  background: var(--tile-accent, var(--accent));
  border-color: var(--tile-accent, var(--accent));
  color: var(--on-accent);
}

.opl-option:disabled { opacity: 0.45; cursor: default; }

/* Verwandte Schalter stehen zusammen und nebeneinander. Zehn Hausregeln
   untereinander wären eine Wand; in zwei, drei Spalten sind sie eine Liste. */
.opl-group {
  display: grid;
  gap: 8px;
  padding: 11px 13px;
  border: 1px solid var(--line);
  border-radius: 13px;
  background: color-mix(in srgb, var(--surface-muted) 55%, transparent);
}

.opl-group-title {
  margin: 0;
  font-size: 11px;
  letter-spacing: 1.4px;
  text-transform: uppercase;
  color: var(--muted);
}

.opl-group-body {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 6px 12px;
}

.opl-toggle {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 7px 10px;
  font-size: 13px;
  text-align: left;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 10px;
  transition: background 140ms ease, border-color 140ms ease;
}

.opl-toggle:hover:not(:disabled) {
  border-color: var(--line);
  background: var(--paper-deep);
}

.opl-toggle-box {
  flex: 0 0 auto;
  width: 18px;
  height: 18px;
  display: grid;
  place-items: center;
  border: 1px solid var(--line-strong);
  border-radius: 5px;
  background: var(--surface);
  font-size: 12px;
  line-height: 1;
  color: transparent;
}

.opl-toggle[aria-pressed="true"] .opl-toggle-box {
  background: var(--tile-accent, var(--accent));
  border-color: var(--tile-accent, var(--accent));
  color: var(--on-accent);
}

.opl-toggle-text { min-width: 0; }
.opl-toggle-hint {
  display: block;
  font-size: 11px;
  color: var(--muted);
}

.opl-toggle:disabled { opacity: 0.45; cursor: default; }

.opl-stepper {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  background: var(--surface-muted);
  border: 1px solid var(--line);
  border-radius: 11px;
}

.opl-stepper button {
  width: 34px;
  height: 32px;
  font-size: 17px;
  line-height: 1;
  border-radius: 8px;
  color: var(--ink-soft);
  transition: background 140ms ease;
}

.opl-stepper button:hover:not(:disabled) { background: var(--paper-deep); }
.opl-stepper button:disabled { opacity: 0.4; cursor: default; }

.opl-stepper output {
  min-width: 52px;
  text-align: center;
  font-family: var(--font-mono);
  font-size: 15px;
}

/* ---------- right rail ---------- */

.opl-rail {
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: 268px;
  padding: 20px 18px;
  background: var(--surface);
  border-left: 1px solid var(--line);
}

.opl-room-card {
  padding: 14px 14px 16px;
  text-align: center;
  background: var(--surface-raised);
  border: 1px solid var(--line);
  border-radius: 16px;
  box-shadow: var(--shadow-card);
}

.opl-room-label {
  margin: 0 0 6px;
  font-size: 10px;
  letter-spacing: 2.4px;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--muted) 76%, var(--amber));
}

.opl-room-code {
  margin: 0 0 12px;
  font-family: var(--font-mono);
  font-size: 40px;
  line-height: 1;
  letter-spacing: 7px;
  text-indent: 7px;
  color: var(--accent);
}

/* The code keeps its own light plate in both themes so it stays scannable. */
.opl-qr {
  display: block;
  width: 132px;
  height: 132px;
  margin: 0 auto;
  padding: 5px;
  background: #fffdf9;
  border-radius: 10px;
  image-rendering: pixelated;
}

.opl-room-url {
  margin: 10px 0 0;
  font-size: 11px;
  word-break: break-all;
  color: var(--muted);
}

.opl-rail-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 2px 2px 0;
  font-size: 10px;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--muted) 76%, var(--amber));
}

.opl-roster {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-height: 0;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--line-strong) transparent;
}

.opl-roster-empty {
  padding: 14px 10px;
  font-size: 12px;
  line-height: 1.5;
  text-align: center;
  color: var(--muted);
  background: var(--surface-muted);
  border: 1px dashed var(--line);
  border-radius: 12px;
}

.opl-player {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 6px 7px;
  border-radius: 11px;
  transition: background 140ms ease;
}

.opl-player:hover { background: var(--surface-muted); }

.opl-avatar {
  display: grid;
  place-items: center;
  flex: none;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  font-size: 11px;
  font-weight: 500;
  color: var(--on-accent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--shadow-color) 18%, transparent);
}

.opl-player.is-offline .opl-avatar { opacity: 0.4; }

.opl-player-name {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.opl-player.is-offline .opl-player-name { color: var(--muted); }

.opl-badge {
  display: grid;
  place-items: center;
  flex: none;
  width: 22px;
  height: 22px;
}

.opl-badge-ready { color: var(--sage); }
.opl-badge-crown { color: var(--amber); }
.opl-badge-phone { color: var(--muted); }

.opl-kick {
  display: grid;
  place-items: center;
  flex: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  color: var(--danger);
  opacity: 0;
  transition: opacity 140ms ease, background 140ms ease;
}

.opl-player:hover .opl-kick,
.opl-kick:focus-visible { opacity: 1; }

.opl-kick:hover { background: var(--danger-soft); }

/* ---------- primary action ---------- */

.opl-start {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 13px;
  font-size: 15px;
  font-weight: 500;
  color: var(--on-accent);
  background: var(--accent);
  border-radius: 13px;
  box-shadow: var(--shadow-card);
  transition: background 150ms ease, transform 150ms ease, box-shadow 150ms ease;
}

.opl-start:hover:not(:disabled) {
  background: var(--accent-strong);
  transform: translateY(-2px);
  box-shadow: var(--shadow-panel);
}

.opl-start:active:not(:disabled) { transform: translateY(0); }

.opl-start:disabled {
  color: var(--muted);
  background: var(--surface-muted);
  border: 1px solid var(--line);
  box-shadow: none;
  cursor: default;
}

.opl-note {
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  text-align: center;
  color: var(--muted);
}

.opl-note.is-error { color: var(--danger); }

/* ---------- narrow screens ---------- */

@media (max-width: 900px) {
  .opl-shell { grid-template-columns: auto minmax(0, 1fr); }
  .opl-rail {
    position: absolute;
    inset: 0 0 auto auto;
    height: 100%;
    box-shadow: var(--shadow-modal);
  }
}

@media (max-width: 640px) {
  .opl-rail { width: 220px; }
  .opl-main { padding: 18px 16px; }
}
`;function An(){if(document.getElementById(it))return;const e=document.createElement("style");e.id=it,e.textContent=Tn,document.head.appendChild(e)}const $t={swords:"M3.5 3.5h3l10 10-3 3-10-10v-3zM20.5 3.5h-3l-4.2 4.2 3 3L20.5 6.5v-3zM6 17l-2.5 2.5M18 17l2.5 2.5M14.5 14.5L17 17l-2 2-2.5-2.5",brush:"M4 20c0-2 1-3 3-3 1.7 0 3 1.3 3 3H4zM10 17l9-9a2.1 2.1 0 0 0-3-3l-9 9",cards:"M9 8.5h7.5a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H9a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 9 8.5zM11 5.6l6.6-1.8a1.5 1.5 0 0 1 1.8 1l2 7.6M12.7 13.4h.01",chat:"M20 12a7 7 0 0 1-7 7H8l-4 3v-4.4A7 7 0 0 1 6.5 6.4 7 7 0 0 1 13 5a7 7 0 0 1 7 7z",cannon:"M3 18h5M5.5 18v-3M8 15l10-6M8 15l-1.5-3L17 6l1.5 3M19 19h2M15 19h2",car:"M4 15h16M5 15l1.6-4.4A2 2 0 0 1 8.5 9h7a2 2 0 0 1 1.9 1.6L19 15M5 15v3M19 15v3M8 18.5h1M15 18.5h1",bird:"M3.5 10.5c3.2-4.5 6.4-4.5 8.5 0 2.1-4.5 5.3-4.5 8.5 0M8 17c2-3 4.2-3 5.8 0",mask:"M4.5 6.5c5-1.6 10-1.6 15 0 0 7-3 12.5-7.5 12.5S4.5 13.5 4.5 6.5zM8.5 11c.9-.8 2.1-.8 3 0M12.5 11c.9-.8 2.1-.8 3 0M10 15.5c1.3.9 2.7.9 4 0",bolt:"M13 3L5 14h6l-1 7 8-11h-6l1-7z",sparkles:"M12 4l1.7 4.3L18 10l-4.3 1.7L12 16l-1.7-4.3L6 10l4.3-1.7L12 4zM18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8z",wand:"M5 19L15 9M15 9l1.5-1.5a2.1 2.1 0 0 1 3 3L18 12M9 4v3M7.5 5.5h3M18 15v2.5M16.75 16.25h2.5",tower:"M8 20V9l4-4 4 4v11M8 20h8M6 20h12M10.5 20v-4h3v4M9 9h6",drama:"M3 4.5h8v6.5a4 4 0 0 1-8 0V4.5zM5.5 7h.01M8.5 7h.01M5.5 9.5c.9.7 2.1.7 3 0M13 8.5h8V15a4 4 0 0 1-8 0V8.5zM15.5 11h.01M18.5 11h.01M15.5 14c.9-.7 2.1-.7 3 0",question:"M9 9a3 3 0 1 1 4.2 2.8c-.8.4-1.2 1-1.2 1.9v.6M12 18h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",ghost:"M5 20V10a7 7 0 0 1 14 0v10l-2.3-1.8L14.4 20 12 18.2 9.6 20l-2.3-1.8L5 20zM9.5 10h.01M14.5 10h.01",hand:"M9 12V5.5a1.5 1.5 0 0 1 3 0V11M12 11V4.5a1.5 1.5 0 0 1 3 0V11M15 11V6.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a5 5 0 0 1-4.3-2.5L6 15.5a1.6 1.6 0 0 1 2.6-1.9L9 14",grid:"M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",puck:"M12 6c4.4 0 8 1.1 8 2.5v7c0 1.4-3.6 2.5-8 2.5s-8-1.1-8-2.5v-7C4 7.1 7.6 6 12 6zM4 8.5c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5",star:"M12 4l2.4 5.2 5.6.7-4.1 3.9 1.1 5.6-5-2.8-5 2.8 1.1-5.6L4 9.9l5.6-.7L12 4z"},Mn="star";function $n(e){return typeof e=="string"&&e in $t}function jt(e,t,n){if(t)return`<img src="${t}" alt="" width="${n}" height="${n}" class="opl-glyph-img" />`;const o=$n(e)?e:Mn;return`<svg viewBox="0 0 24 24" width="${n}" height="${n}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${$t[o]}" /></svg>`}const jn={catalog:"M4 5h6v6H4zM14 5h6v6h-6zM4 15h6v4H4zM14 15h6v4h-6z",settings:"M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-3-1.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0-1.2-2.9H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.3-3l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 2.9-1.2V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 3 1.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.6 1z",theme:"M12 3v2M12 19v2M5 12H3M21 12h-2M6.3 6.3L4.9 4.9M19.1 19.1l-1.4-1.4M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",crown:"M4 8l3.5 3L12 5l4.5 6L20 8l-1.5 10h-13L4 8z",phone:"M9 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM11 18h2",kick:"M9 9l6 6M15 9l-6 6M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",users:"M15.5 20v-2a3.5 3.5 0 0 0-3.5-3.5H7A3.5 3.5 0 0 0 3.5 18v2M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20.5 20v-2a3.5 3.5 0 0 0-2.6-3.4M16 4.1a3.5 3.5 0 0 1 0 6.8",back:"M15 5l-7 7 7 7",play:"M7 5l11 7-11 7V5z",fullscreen:"M8 4H4v4M16 4h4v4M20 16v4h-4M4 16v4h4",dots:"M6 12h.01M12 12h.01M18 12h.01",check:"M5 12.5l4.5 4.5L19 7"};function Y(e,t,n=1.7){return`<svg viewBox="0 0 24 24" width="${t}" height="${t}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="${n}" stroke-linecap="round" stroke-linejoin="round"><path d="${jn[e]}" /></svg>`}const Hn={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function C(e){return String(e).replace(/[&<>"']/g,t=>Hn[t]??t)}function Ht(e){var n;const t=((n=e.visual)==null?void 0:n.accent)??"var(--accent)";return`--tile-accent:${C(t)};--tile-tint:color-mix(in srgb, ${C(t)} 16%, var(--surface));`}function Gn(e,t){var o,a,r;const n=((o=e.visual)==null?void 0:o.eyebrow)??"";return`
    <button type="button" class="opl-tile" style="${Ht(e)}"
            data-action="select-game" data-game-id="${C(e.id)}"
            aria-label="${C(e.displayName)}">
      <span class="opl-tile-art">${jt((a=e.visual)==null?void 0:a.icon,(r=e.visual)==null?void 0:r.iconPath,40)}</span>
      <span class="opl-tile-body">
        ${n?`<span class="opl-tile-eyebrow">${C(n)}</span>`:""}
        <span class="opl-tile-name">${C(e.displayName)}</span>
        <span class="opl-tile-meta">${Y("users",13)}${e.minPlayers}–${e.maxPlayers}</span>
      </span>
    </button>
  `}function In(e,t,n,o){var s,g,i;const a=String(t),r=e.options.map(d=>`
        <button type="button" class="opl-option"
                aria-pressed="${d.id===a?"true":"false"}"
                ${n?"disabled":""}
                data-action="setup-select"
                data-action-key="${C(e.actionKey??e.id)}"
                data-value="${C(d.id)}"
                ${d.description?`title="${C(d.description)}"`:""}>
          ${C(d.label)}
        </button>`).join(""),l=e.options.find(d=>d.id===a),p=((s=l==null?void 0:l.rules)==null?void 0:s[o])??((g=l==null?void 0:l.rules)==null?void 0:g.en)??((i=l==null?void 0:l.rules)==null?void 0:i.de),c=p!=null&&p.length?`<details class="opl-rules-preview"><summary>${C(F(o).showRules)}</summary>${p.map(d=>`<section><h3>${C(d.title)}</h3><ul>${d.lines.map(y=>`<li>${C(y)}</li>`).join("")}</ul></section>`).join("")}</details>`:"";return`
    <div class="opl-field">
      <p class="opl-field-label">${C(e.label)}</p>
      <div class="opl-options">${r}</div>
      ${l!=null&&l.description?`<p class="opl-field-hint">${C(l.description)}</p>`:""}
      ${c}
      ${e.description?`<p class="opl-field-hint">${C(e.description)}</p>`:""}
    </div>
  `}function Bn(e,t,n){const o=String(t)===e.onValue,a=o?e.offValue:e.onValue;return`
    <button type="button" class="opl-toggle" aria-pressed="${o?"true":"false"}"
            ${n?"disabled":""}
            data-action="setup-select"
            data-action-key="${C(e.actionKey??e.id)}"
            data-value="${C(a)}"
            ${e.description?`title="${C(e.description)}"`:""}>
      <span class="opl-toggle-box" aria-hidden="true">✓</span>
      <span class="opl-toggle-text">${C(e.label)}</span>
    </button>
  `}function qn(e,t,n){const o=typeof t=="number"?t:Number(t),a=Number.isFinite(o)?o:e.defaultValue,r=C(e.actionKey??e.id),l=(p,c,s)=>`
    <button type="button" ${s||n?"disabled":""}
            data-action="setup-number" data-action-key="${r}"
            data-value="${a+p}" aria-label="${C(e.label)} ${c}">${c}</button>`;return`
    <div class="opl-field">
      <p class="opl-field-label">${C(e.label)}</p>
      <div class="opl-stepper">
        ${l(-e.step,"−",a-e.step<e.min)}
        <output>${a}</output>
        ${l(e.step,"+",a+e.step>e.max)}
      </div>
      ${e.description?`<p class="opl-field-hint">${C(e.description)}</p>`:""}
    </div>
  `}function Vn(e,t,n,o){const a=e.lobbySetup;if(!a)return"";const r=a.fields.filter(v=>on(v,a.fields,t)),l=v=>{const x=t[v.settingKey??v.id]??v.defaultValue;return v.kind==="select"?In(v,x,n,o):v.kind==="toggle"?Bn(v,x,n):qn(v,x,n)},p=[];for(const v of r){const x=v.group??null,h=p[p.length-1],w=x!==null?p.find(u=>u.title===x):(h==null?void 0:h.title)===null?h:void 0;if(w){w.html.push(l(v));continue}p.push({title:x,html:[l(v)]})}const c=p.map(v=>v.title===null?v.html.join(""):`
        <div class="opl-group">
          <p class="opl-group-title">${C(v.title)}</p>
          <div class="opl-group-body">${v.html.join("")}</div>
        </div>
      `).join(""),s=a.confirmation,g=s?t[s.settingKey]===!0:!1,i=s?`<div class="opl-field">
         <div class="opl-options">
           <button type="button" class="opl-option" aria-pressed="${g?"true":"false"}"
                   ${n?"disabled":""}
                   data-action="setup-confirm" data-action-type="${C(s.actionType)}">
             ${C(s.label??"OK")}
           </button>
         </div>
         ${s.description?`<p class="opl-field-hint">${C(s.description)}</p>`:""}
       </div>`:"",d=e.playerSetup,y=(d==null?void 0:d.kind)==="choice"&&d.assignment==="balanced-random"?`<button type="button" class="opl-option" data-action="setup-confirm" data-action-type="shuffle-player-setup" ${n?"disabled":""}>${C(d.shuffleLabel??F(o).shuffleTeams)}</button>`:"";return c+y+i}function Fn(e,t,n,o){return e?Nn(e,t,n,o):""}function Nn(e,t,n,o){var l,p,c,s;const a=F(n),r=((l=e.lobbySetup)==null?void 0:l.description)??e.description;return`
    <section class="opl-open-card" style="${Ht(e)}">
      <div class="opl-setup">
        <div class="opl-setup-head">
          <span class="opl-setup-badge">${jt((p=e.visual)==null?void 0:p.icon,(c=e.visual)==null?void 0:c.iconPath,30)}</span>
          <div class="opl-setup-title">
            <p class="opl-tile-eyebrow">${C(((s=e.visual)==null?void 0:s.eyebrow)??a.shellSetupKicker)}</p>
            <p class="opl-tile-name" style="font-size:19px;min-height:0">${C(e.displayName)}</p>
            ${r?`<p class="opl-setup-desc">${C(r)}</p>`:""}
          </div>
          <button type="button" class="opl-back" data-action="back">
            ${Y("back",15)}${C(a.shellBackToCatalog)}
          </button>
        </div>
        ${Vn(e,t,o,n)}
      </div>
    </section>
  `}function On(e){return e.games.map(t=>Gn(t)).join("")}function Dn(e){const t=e.trim().split(/\s+/).filter(Boolean);return t.length===0?"?":t.length===1?t[0].slice(0,2).toUpperCase():(t[0][0]+t[1][0]).toUpperCase()}function Wn(e){const t=e.replace("#",""),n=t.length===3?t.split("").map(l=>l+l).join(""):t,o=Number.parseInt(n,16);if(!Number.isFinite(o)||n.length!==6)return"#ffffff";const a=[o>>16&255,o>>8&255,o&255].map(l=>{const p=l/255;return p<=.03928?p/12.92:((p+.055)/1.055)**2.4});return .2126*a[0]+.7152*a[1]+.0722*a[2]>.45?"#1d1d1b":"#ffffff"}function Kn(e,t){const n=F(t.language),o=[];e.id===t.hostControlHolderId&&o.push(`<span class="opl-badge opl-badge-crown" title="${C(n.hostControlDelegatedTitle)}">${Y("crown",16)}</span>`),e.id===t.hostControlRequestId&&o.push(`<span class="opl-badge opl-badge-phone" title="${C(n.hostControlRequestTitle)}">${Y("phone",16)}</span>`),e.isReady&&o.push(`<span class="opl-badge opl-badge-ready" title="${C(n.ready)}">${Y("check",16,2.1)}</span>`);const a=t.canKick?`<button type="button" class="opl-kick" data-action="kick" data-player-id="${C(e.id)}" aria-label="${C(n.kickPlayer(e.name))}">${Y("kick",17)}</button>`:"",r=e.selectedCharacterName?`<span class="opl-field-hint" style="display:block;font-size:11px">${C(e.selectedCharacterName)}</span>`:"";return`
    <div class="opl-player${e.connected?"":" is-offline"}">
      <span class="opl-avatar" style="background:${C(e.color)};color:${Wn(e.color)}">${e.avatar?`<img src="${C(e.avatar)}" alt="" width="30" height="30" style="border-radius:50%;object-fit:cover" />`:C(Dn(e.name))}</span>
      <span class="opl-player-name">${C(e.name)}${r}</span>
      ${o.join("")}
      ${a}
    </div>
  `}function Un(e){const t=F(e.language),n=e.qrDataUrl?`<img class="opl-qr" src="${e.qrDataUrl}" alt="${C(t.scanQr)}" />`:"";return`
    <div class="opl-room-card">
      <p class="opl-room-label">${C(t.roomPrefix)}</p>
      <p class="opl-room-code">${C(e.roomCode)}</p>
      ${n}
      <button type="button" data-action="open-solo-controller" style="margin-top:8px;width:100%;padding:8px 10px;border-radius:10px;border:1px solid var(--accent);background:var(--accent-soft);color:var(--accent-strong);font-weight:800;font-size:12px;cursor:pointer;">📱 1 fős próba (Kontroller)</button>
    </div>
  `}function _n(e){const t=F(e.language);return e.players.length===0?`<div class="opl-roster-empty">${C(t.shellRosterEmpty)}</div>`:e.players.map(n=>Kn(n,e)).join("")}const je="data-opl-shell",Ke="opl:open-host-controls",Ue="opl:toggle-fullscreen",dt={head:"",catalog:"",room:"",roster:"",action:""};function Jn(e){return[e.id,e.name,e.avatar??"",e.color,e.isReady?"1":"0",e.connected?"1":"0",e.selectedCharacterName??""].join(":")}function Qn(e,t){var o;const n=e.room;return{roomCode:(n==null?void 0:n.code)??"----",joinUrl:(n==null?void 0:n.joinUrl)??"",qrDataUrl:t,players:(n==null?void 0:n.players)??[],language:(n==null?void 0:n.language)??e.preferredLanguage,canKick:zt(n),hostControlHolderId:(n==null?void 0:n.hostControl.holderPlayerId)??null,hostControlRequestId:((o=n==null?void 0:n.hostControl.pendingRequest)==null?void 0:o.playerId)??null}}function Yn(e,t){const n=F(t),o=e.room,a=(o==null?void 0:o.players)??[],r=o==null?void 0:o.availableGames.find(c=>c.id===o.selectedGameId);if(Ge(o))return{label:n.shellRoundRunning,icon:"play",enabled:!1,note:null};if(!r)return{label:n.shellStartRound,icon:"play",enabled:!1,note:n.noActiveGameSelectLine};const p=an(r,o==null?void 0:o.selectedGameSettings)-a.length;if(p>0)return{label:n.shellStartRound,icon:"play",enabled:!1,note:n.shellNeedsPlayers(p)};if(Pn(r)){const c=a.filter(s=>s.isReady).length;return{label:n.shellReadyCount(c,a.length),icon:"check",enabled:!1,note:n.autoReadyLine}}return{label:n.shellStartRound,icon:"play",enabled:!0,note:null}}function Zn(e){An();const t=document.createElement("div");t.className="opl-shell",t.hidden=!0,t.innerHTML=`
    <nav class="opl-dock" aria-label="Host">
      <a href="/" class="opl-brand" title="Vissza a PartyBox főmenübe" style="text-decoration:none;color:var(--accent);">PB</a>
      <span class="opl-dock-rule"></span>
      <button type="button" class="opl-dock-button" data-action="show-catalog" aria-pressed="true"
              data-dock="catalog">${Y("catalog",21)}</button>
      <span class="opl-dock-spacer"></span>
      <button type="button" class="opl-dock-button" data-action="toggle-fullscreen"
              data-dock="fullscreen">${Y("fullscreen",21)}</button>
      <button type="button" class="opl-dock-button" data-action="toggle-theme"
              data-dock="theme">${Y("theme",21)}</button>
      <button type="button" class="opl-dock-button" data-action="open-settings"
              data-dock="settings">${Y("settings",21)}</button>
    </nav>
    <main class="opl-main">
      <p class="opl-kicker" data-section="kicker"></p>
      <h1 class="opl-title" data-section="title"></h1>
      <div class="opl-board">
        <div data-section="open"></div>
        <div class="opl-catalog" data-section="catalog"></div>
      </div>
    </main>
    <aside class="opl-rail">
      <div data-section="room"></div>
      <p class="opl-rail-label" data-section="roster-label"></p>
      <div class="opl-roster" data-section="roster"></div>
      <button type="button" class="opl-start" data-action="start-round" data-section="start"></button>
      <p class="opl-note" data-section="note"></p>
    </aside>
  `,document.body.appendChild(t);const n=u=>t.querySelector(`[data-section="${u}"]`),o={kicker:n("kicker"),title:n("title"),open:n("open"),catalog:n("catalog"),room:n("room"),rosterLabel:n("roster-label"),roster:n("roster"),start:n("start"),note:n("note")},a={catalog:t.querySelector('[data-dock="catalog"]'),fullscreen:t.querySelector('[data-dock="fullscreen"]'),theme:t.querySelector('[data-dock="theme"]'),settings:t.querySelector('[data-dock="settings"]')};function r(u,f){const k={catalog:u.shellBackToCatalog,fullscreen:document.fullscreenElement?u.exitFullscreen:u.fullscreen,theme:`${u.themeLabel}: ${f==="dark"?u.themeLight:u.themeDark}`,settings:u.shellSetupKicker};for(const[E,z]of Object.entries(k))a[E].setAttribute("aria-label",z),a[E].title=z}let l={...dt},p=null,c=null,s=null,g=!1,i=!1;function d(u){!u||u===s||(s=u,et.toDataURL(u,{margin:1,width:264,errorCorrectionLevel:"M",color:{dark:Le.light.color.text,light:Le.light.color.surfaceRaised}}).then(f=>{i||s!==u||(c=f,l.room="",y(e.getState()))}).catch(()=>{s===u&&(s=null)}))}function y(u){const f=u.room;if(!f)return;const k=f.language??u.preferredLanguage,E=F(k),z=rt(f.theme);r(E,z),z!==p&&(pn(t,z),p=z);const A=f.availableGames.find(M=>M.id===f.selectedGameId),j=Qn(u,c),H=Yn(u,k),$=Ge(f);d(f.joinUrl);const G=`${k}:${(A==null?void 0:A.displayName)??""}`;G!==l.head&&(l.head=G,o.kicker.textContent=A?E.shellSetupKicker:E.shellKicker,o.title.textContent=A?A.displayName:E.shellTitle);const N=[k,f.selectedGameId??"",$?"1":"0",f.availableGames.map(M=>M.id).join(","),JSON.stringify(f.selectedGameSettings??{})].join("|");N!==l.catalog&&(l.catalog=N,o.open.innerHTML=Fn(A,f.selectedGameSettings??{},k,$),o.catalog.hidden=!!A,o.catalog.innerHTML=A?"":On({games:f.availableGames,selectedGameId:f.selectedGameId,settings:f.selectedGameSettings??{}}));const D=`${f.code}|${c?"1":"0"}|${k}`;D!==l.room&&(l.room=D,o.room.innerHTML=Un(j));const L=[k,j.canKick?"1":"0",j.hostControlHolderId??"",j.hostControlRequestId??"",f.players.map(Jn).join(";")].join("|");L!==l.roster&&(l.roster=L,o.rosterLabel.innerHTML=`<span>${C(E.players)}</span><span>${f.players.length}</span>`,o.roster.innerHTML=_n(j));const P=`${H.label}|${H.enabled?"1":"0"}|${H.note??""}|${u.error??""}`;if(P!==l.action){l.action=P,o.start.innerHTML=`${Y(H.icon,18)}<span>${C(H.label)}</span>`,o.start.disabled=!H.enabled;const M=u.error??H.note;o.note.textContent=M??"",o.note.classList.toggle("is-error",!!u.error),o.note.style.display=M?"block":"none"}}function v(u){u!==g&&(g=u,t.hidden=!u,document.documentElement.setAttribute(je,u?"on":"off"),u||(l={...dt},p=null))}t.addEventListener("click",u=>{var A,j,H;const f=u.target,k=f==null?void 0:f.closest("[data-action]");if(!k)return;const E=e.getState(),z=((A=E.room)==null?void 0:A.selectedGameId)??null;switch(k.dataset.action){case"select-game":{const $=k.dataset.gameId;$&&e.selectGame($);break}case"back":e.returnToGameSelection();break;case"start-round":e.startRound();break;case"open-solo-controller":{const $=(j=E.room)==null?void 0:j.joinUrl;$&&window.open($,"partybox_solo_ctrl","width=430,height=780");break}case"kick":{const $=k.dataset.playerId;$&&e.kickPlayer($);break}case"setup-select":case"setup-number":{const $=k.dataset.actionKey,G=k.dataset.value;if(z&&$&&G!==void 0){const N=k.dataset.action==="setup-number"?Number(G):G;e.sendGameHostAction(z,{type:"configure-lobby",[$]:N})}break}case"setup-confirm":{const $=k.dataset.actionType;z&&$&&e.sendGameHostAction(z,{type:$});break}case"show-catalog":e.returnToGameSelection();break;case"toggle-theme":e.setTheme(rt((H=E.room)==null?void 0:H.theme)==="dark"?"light":"dark");break;case"open-settings":window.dispatchEvent(new CustomEvent(Ke));break;case"toggle-fullscreen":window.dispatchEvent(new CustomEvent(Ue));break}});const x=u=>{var E;if(!g||u.metaKey||u.ctrlKey||u.altKey)return;const f=document.activeElement;if(f instanceof HTMLInputElement||f instanceof HTMLTextAreaElement)return;if(u.code==="Space"){u.preventDefault(),e.startRound();return}const k=/^Digit([1-9])$/.exec(u.code);if(k){const z=(E=e.getState().room)==null?void 0:E.availableGames[Number(k[1])-1];z&&e.selectGame(z.id)}};window.addEventListener("keydown",x);const h=()=>{g&&y(e.getState())};document.addEventListener("fullscreenchange",h);const w=e.subscribe(u=>{i||(v(Xn(u)),g&&y(u))});return()=>{i=!0,w(),window.removeEventListener("keydown",x),document.removeEventListener("fullscreenchange",h),document.documentElement.removeAttribute(je),t.remove()}}function Xn(e){return Mt(e).kind==="shell"}function ct(e){return!!(e.fullscreenElement??e.webkitFullscreenElement)}async function eo(e){const t=e.documentElement;if(typeof t.requestFullscreen=="function"){await t.requestFullscreen();return}typeof t.webkitRequestFullscreen=="function"&&await t.webkitRequestFullscreen()}async function to(e){if(typeof e.exitFullscreen=="function"){await e.exitFullscreen();return}typeof e.webkitExitFullscreen=="function"&&await e.webkitExitFullscreen()}function no(e){const t=document,n=document.createElement("div");fe(n),U(n,{position:"fixed",right:S.offset.edge,bottom:`calc(${S.offset.dockBottom} + 64px)`,zIndex:S.zIndex.dock,pointerEvents:"auto",display:"flex",flexDirection:"column",alignItems:"center",gap:"10px",justifyContent:"center"});const a=St("Vollbild",`
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
      <path d="M8 4H4v4" />
      <path d="M16 4h4v4" />
      <path d="M20 16v4h-4" />
      <path d="M4 16v4h4" />
      <path d="M9 9 4 4" />
      <path d="M15 9 20 4" />
      <path d="M15 15 20 20" />
      <path d="M9 15 4 20" />
    </svg>
  `);n.appendChild(a),document.body.appendChild(n);function r(){var v;const i=e.getState(),d=F(((v=i.room)==null?void 0:v.language)??i.preferredLanguage),y=ct(t);Ct(a,{active:y,label:y?`${d.exitFullscreen} (F)`:`${d.fullscreen} (F)`})}function l(){const i=document.documentElement.getAttribute(je)==="on";n.style.display=i?"none":"flex"}async function p(){try{if(ct(t)){await to(t);return}await eo(t)}catch{r()}}function c(i){if(i.repeat)return;const d=i.target,y=d==null?void 0:d.tagName,v=y==="INPUT"||y==="TEXTAREA"||y==="SELECT"||(d==null?void 0:d.isContentEditable)===!0,x=i.key.toLowerCase();if(!v){if(x==="f"){i.preventDefault(),p();return}if(x==="g"){if(!e.getState().room)return;i.preventDefault(),e.returnToGameSelection();return}}}a.addEventListener("click",i=>{i.currentTarget.blur(),p()}),t.addEventListener("fullscreenchange",r),t.addEventListener("webkitfullscreenchange",r),window.addEventListener("keydown",c);const s=()=>{p()};window.addEventListener(Ue,s);const g=e.subscribe(()=>{r(),l()});return r(),l(),()=>{t.removeEventListener("fullscreenchange",r),t.removeEventListener("webkitfullscreenchange",r),window.removeEventListener("keydown",c),window.removeEventListener(Ue,s),g(),n.remove()}}function oo(){var g;if(typeof window>"u"||typeof document>"u"||typeof navigator>"u")return()=>{};const e=navigator;if(!((g=e.wakeLock)!=null&&g.request))return()=>{};let t=!0,n=null,o=!1;const a=()=>{n==null||n.removeEventListener("release",a),n=null,t&&document.visibilityState==="visible"&&window.setTimeout(()=>{l()},1e3)},r=()=>{if(!n)return;const i=n;n=null,i.removeEventListener("release",a),i.release().catch(()=>{})},l=async()=>{if(!(!t||document.visibilityState!=="visible"||n||o)){o=!0;try{const i=await e.wakeLock.request("screen");if(!t||document.visibilityState!=="visible"){i.release().catch(()=>{});return}n=i,n.addEventListener("release",a)}catch{n=null}finally{o=!1}}},p=()=>{document.visibilityState==="visible"&&l()},c=()=>{n||l()};l(),document.addEventListener("visibilitychange",p),window.addEventListener("pointerdown",c,{passive:!0}),window.addEventListener("touchstart",c,{passive:!0}),window.addEventListener("keydown",c),window.addEventListener("focus",c),window.addEventListener("pageshow",c);const s=window.setInterval(c,3e4);return()=>{t=!1,document.removeEventListener("visibilitychange",p),window.removeEventListener("pointerdown",c),window.removeEventListener("touchstart",c),window.removeEventListener("keydown",c),window.removeEventListener("focus",c),window.removeEventListener("pageshow",c),window.clearInterval(s),r()}}function ao(e){const t=document.createElement("div");t.setAttribute("role","status"),t.setAttribute("aria-live","polite"),t.style.cssText="position:fixed;top:0;left:0;right:0;z-index:10000;padding:14px 20px;background:var(--paper-deep,#f6dfac);color:var(--text-main,#352436);text-align:center;font:700 18px system-ui;box-shadow:0 2px 12px #0002;pointer-events:none",document.body.append(t);const n=e.subscribe(o=>{t.hidden=o.connected||!o.room,t.textContent=F(o.preferredLanguage).reconnectingToRoom});return()=>{n(),t.remove()}}const Gt="open-party-lab.host-sound-effects-volume",_e=1,It=new WeakSet,he=new Set;let qe=null;function Bt(e){return Number.isFinite(e)?Math.max(0,Math.min(1,e)):_e}function qt(){if(typeof window>"u"||typeof window.localStorage>"u")return _e;const e=window.localStorage.getItem(Gt);return e===null?_e:Bt(Number(e))}function ro(e){It.add(e)}function lo(){if(typeof AudioNode>"u"||qe)return;qe=AudioNode.prototype.connect;const e=qe,t=function(n,...o){const a=this.context;if(n!==a.destination||It.has(a)||typeof OfflineAudioContext<"u"&&a instanceof OfflineAudioContext)return Reflect.apply(e,this,[n,...o]);let r;for(const l of he)if(l.context===a){r=l.gain;break}return r||(r=a.createGain(),r.gain.value=qt(),he.add({context:a,gain:r}),Reflect.apply(e,r,[a.destination]),a.addEventListener("statechange",()=>{if(a.state==="closed")for(const l of he)l.context===a&&he.delete(l)})),Reflect.apply(e,this,[r,...o]),n};AudioNode.prototype.connect=t}function so(e){const t=Bt(e);typeof window<"u"&&typeof window.localStorage<"u"&&window.localStorage.setItem(Gt,String(t));for(const n of he){if(n.context.state==="closed"){he.delete(n);continue}const o=n.context.currentTime;n.gain.gain.cancelScheduledValues(o),n.gain.gain.setTargetAtTime(t,o,.02)}return t}function Vt(e){var n,o;const t=(n=e.room)==null?void 0:n.selectedGameId;return t?(o=e.room)==null?void 0:o.availableGames.find(a=>a.id===t):void 0}function io(e){var t;return rn((t=Vt(e))==null?void 0:t.hostChrome)}const Ft="lobby",tt="default",ut=["pointerdown","keydown","touchstart"];function Je(e,t){return{...e,bpm:t.bpm??110,rootMidi:t.rootMidi??52,masterGain:t.masterGain??.16}}const He={calmFocus:{bars:64,legato:!0,leadPattern:[0,null,null,null,null,null,7,null,null,null,null,null,4,null,null,null,2,null,null,null,null,null,null,null,7,null,null,null,null,null,null,null,4,null,null,null,null,null,9,null,null,null,null,null,7,null,null,null,2,null,null,null,null,null,null,null,0,null,null,null,null,null,null,null],bassPattern:[0,null,null,null,null,null,null,null,7,null,null,null,null,null,null,null],padPattern:[0,null,null,null],barProgression:[0,0,5,5,9,9,5,7,0,0,5,5,9,7,5,0,9,9,5,5,0,0,7,7,5,5,0,9,5,7,0,0,0,5,9,7,5,0,5,7,9,5,0,0,5,9,7,7,5,0,9,9,7,5,0,5,9,7,5,0,5,7,0,0],kickPattern:[],snarePattern:[],hatPattern:[],leadWave:"sine",bassWave:"sine",padWave:"sine",padChordIntervals:[0,7,12,16],leadGain:.038,bassGain:.06,padGain:.1,drumGain:0,lowpassHz:1400},calmReveal:{bars:64,legato:!0,leadPattern:[4,null,null,null,7,null,null,null,12,null,null,null,null,null,7,null,9,null,null,null,null,null,7,null,4,null,null,null,null,null,null,null,7,null,null,null,12,null,null,null,14,null,null,null,12,null,null,null,7,null,null,null,null,null,4,null,0,null,null,null,null,null,null,null],bassPattern:[0,null,null,null,null,null,null,null,7,null,null,null,null,null,null,null],padPattern:[0,null,null,null],barProgression:[0,0,5,5,9,9,7,7,5,5,0,0,9,5,7,0,0,9,5,7,0,9,5,7,5,5,0,0,9,7,0,0,5,9,0,7,5,5,9,7,0,5,9,5,0,0,7,7,9,9,5,0,7,5,9,7,5,0,5,9,7,5,0,0],kickPattern:[.2,0,0,0,0,0,0,0,.12,0,0,0,0,0,0,0],snarePattern:[],hatPattern:[],leadWave:"triangle",bassWave:"sine",padWave:"sine",padChordIntervals:[0,7,12,16],leadGain:.035,bassGain:.055,padGain:.085,drumGain:.06,lowpassHz:1750},lobby:{leadPattern:[0,null,7,null,3,null,10,null,7,null,12,null,10,null,7,null],bassPattern:[0,null,null,null,-5,null,null,null,-2,null,null,null,-5,null,null,null],padPattern:[0,null,3,null],barProgression:[0,-5,-2,3],kickPattern:[1,0,0,0,.7,0,0,0,1,0,0,0,.7,0,0,0],snarePattern:[0,0,0,0,0,0,.7,0,0,0,0,0,0,0,.7,0],hatPattern:[.24,0,.18,0,.22,0,.18,0,.24,0,.18,0,.22,0,.18,0],leadWave:"triangle",bassWave:"sine",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.075,bassGain:.1,padGain:.08,drumGain:.16,lowpassHz:2200},battle:{leadPattern:[0,null,3,null,7,null,10,null,12,null,10,null,7,5,3,null],bassPattern:[0,null,0,null,-5,null,-5,null,-2,null,-2,null,-5,null,-5,null],padPattern:[0,null,-2,null],barProgression:[0,-5,-2,-7],kickPattern:[1,0,.45,0,.8,0,.32,0,1,0,.45,0,.8,0,.32,0],snarePattern:[0,0,0,.12,0,0,.7,0,0,0,0,.12,0,0,.78,0],hatPattern:[.18,.14,.18,.14,.2,.14,.18,.14,.18,.14,.18,.14,.2,.14,.18,.14],leadWave:"square",bassWave:"sawtooth",padWave:"triangle",padChordIntervals:[0,7,10],leadGain:.07,bassGain:.12,padGain:.065,drumGain:.18,lowpassHz:2400},frostfire:{leadPattern:[0,null,3,null,7,null,10,null,7,null,12,null,10,null,3,null],bassPattern:[0,null,null,null,-5,null,null,null,-2,null,null,null,-5,null,null,null],padPattern:[0,null,3,null],barProgression:[0,-5,-2,3],kickPattern:[.72,0,0,0,.42,0,0,0,.72,0,0,0,.42,0,0,0],snarePattern:[0,0,0,0,0,0,.34,0,0,0,0,0,0,0,.34,0],hatPattern:[.08,0,.06,0,.1,0,.06,0,.08,0,.06,0,.1,0,.06,0],leadWave:"triangle",bassWave:"sine",padWave:"sine",padChordIntervals:[0,3,7,12],leadGain:.075,bassGain:.12,padGain:.075,drumGain:.11,lowpassHz:1900},chase:{leadPattern:[0,3,7,10,12,10,7,3,0,3,7,10,12,15,10,7],bassPattern:[0,null,-5,null,0,null,-2,null,0,null,-5,null,0,null,-2,null],padPattern:[0,null,7,null],barProgression:[0,-2,-5,-2],kickPattern:[1,0,.5,0,.85,.3,.42,0,1,0,.5,0,.85,.3,.42,0],snarePattern:[0,0,0,.1,0,0,.76,0,0,0,0,.1,0,0,.76,0],hatPattern:[.22,.18,.22,.18,.22,.18,.22,.18,.22,.18,.22,.18,.22,.18,.22,.18],leadWave:"square",bassWave:"triangle",padWave:"sine",padChordIntervals:[0,5,12],leadGain:.075,bassGain:.115,padGain:.05,drumGain:.18,lowpassHz:2800},arcade:{leadPattern:[0,null,7,12,7,null,10,7,0,null,5,7,10,7,5,null],bassPattern:[0,null,null,0,-5,null,null,-5,-2,null,null,-2,-5,null,null,-5],padPattern:[0,7,5,7],barProgression:[0,-5,-2,0],kickPattern:[1,0,.35,0,.8,0,.35,0,1,0,.35,0,.8,0,.35,0],snarePattern:[0,0,0,0,0,0,.8,0,0,0,0,0,0,0,.8,0],hatPattern:[.24,.1,.2,.1,.24,.1,.2,.1,.24,.1,.2,.1,.24,.1,.2,.1],leadWave:"triangle",bassWave:"square",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.08,bassGain:.11,padGain:.05,drumGain:.18,lowpassHz:3e3},mystery:{leadPattern:[0,null,null,7,null,null,3,null,-2,null,null,5,null,null,3,null],bassPattern:[0,null,null,null,-7,null,null,null,-5,null,null,null,-7,null,null,null],padPattern:[0,null,-5,null],barProgression:[0,-7,-5,-2],kickPattern:[.75,0,0,0,.45,0,0,0,.75,0,0,0,.45,0,0,0],snarePattern:[0,0,0,.08,0,0,.5,0,0,0,0,.08,0,0,.55,0],hatPattern:[.1,0,.08,0,.1,0,.08,0,.1,0,.08,0,.1,0,.08,0],leadWave:"sine",bassWave:"triangle",padWave:"triangle",padChordIntervals:[0,6,12],leadGain:.06,bassGain:.095,padGain:.085,drumGain:.12,lowpassHz:1800},gentle:{leadPattern:[0,null,5,null,7,null,9,null,12,null,9,null,7,null,5,null],bassPattern:[0,null,null,null,-5,null,null,null,0,null,null,null,-2,null,null,null],padPattern:[0,null,5,null],barProgression:[0,-5,0,-2],kickPattern:[.55,0,0,0,.4,0,0,0,.55,0,0,0,.4,0,0,0],snarePattern:[0,0,0,.06,0,0,.35,0,0,0,0,.06,0,0,.35,0],hatPattern:[.08,0,.06,0,.08,0,.06,0,.08,0,.06,0,.08,0,.06,0],leadWave:"sine",bassWave:"sine",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.055,bassGain:.08,padGain:.085,drumGain:.1,lowpassHz:2e3},sports:{leadPattern:[0,7,null,10,12,10,null,7,0,7,null,10,12,15,12,10],bassPattern:[0,null,0,null,-5,null,-5,null,0,null,0,null,-2,null,-2,null],padPattern:[0,7,5,10],barProgression:[0,-5,0,-2],kickPattern:[1,0,.3,0,.9,0,.3,0,1,0,.3,0,.9,0,.3,0],snarePattern:[0,0,0,0,0,0,.82,0,0,0,0,0,0,0,.82,0],hatPattern:[.22,.14,.22,.14,.22,.14,.22,.14,.22,.14,.22,.14,.22,.14,.22,.14],leadWave:"square",bassWave:"sawtooth",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.08,bassGain:.12,padGain:.055,drumGain:.19,lowpassHz:3100},kitchen:{leadPattern:[0,null,4,null,7,null,9,null,12,null,9,null,7,null,4,null],bassPattern:[0,null,null,0,-5,null,null,-5,0,null,null,0,-2,null,null,-2],padPattern:[0,null,7,null],barProgression:[0,-5,0,-2],kickPattern:[.9,0,.28,0,.72,0,.28,0,.9,0,.28,0,.72,0,.28,0],snarePattern:[0,0,0,0,0,0,.72,0,0,0,0,0,0,0,.72,0],hatPattern:[.18,.08,.2,.08,.18,.08,.2,.08,.18,.08,.2,.08,.18,.08,.2,.08],leadWave:"triangle",bassWave:"triangle",padWave:"sine",padChordIntervals:[0,7,12],leadGain:.07,bassGain:.1,padGain:.055,drumGain:.16,lowpassHz:2700},western:{leadPattern:[0,null,7,null,10,null,7,null,0,null,5,null,7,null,3,null],bassPattern:[0,null,0,null,-5,null,-5,null,-2,null,-2,null,-5,null,-5,null],padPattern:[0,null,-2,null],barProgression:[0,-5,-2,-5],kickPattern:[.85,0,.22,0,.7,0,.22,0,.85,0,.22,0,.7,0,.22,0],snarePattern:[0,0,0,0,0,0,.65,0,0,0,0,0,0,0,.65,0],hatPattern:[.12,0,.1,0,.12,0,.1,0,.12,0,.1,0,.12,0,.1,0],leadWave:"triangle",bassWave:"sine",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.07,bassGain:.1,padGain:.055,drumGain:.14,lowpassHz:2100},sugarCountry:{bars:16,leadPattern:[0,null,7,12,null,10,7,null,5,null,7,10,null,7,3,null],bassPattern:[0,null,0,null,-5,null,-5,null,-2,null,-2,null,-5,null,-5,null],padPattern:[0,null,7,null],barProgression:[0,-5,-2,-5,3,-2,-5,0],kickPattern:[.82,0,.18,0,.68,0,.16,0,.82,0,.18,0,.68,0,.16,0],snarePattern:[0,0,0,0,0,0,.62,0,0,0,0,0,0,0,.66,0],hatPattern:[.1,0,.08,0,.12,0,.08,0,.1,0,.08,0,.12,0,.08,0],leadWave:"triangle",bassWave:"sine",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.075,bassGain:.095,padGain:.045,drumGain:.13,lowpassHz:2450},strategy:{leadPattern:[0,null,3,null,7,null,12,null,10,null,7,null,5,null,3,null],bassPattern:[0,null,null,null,-5,null,null,null,-2,null,null,null,-5,null,null,null],padPattern:[0,null,-2,null],barProgression:[0,-5,-2,-5],kickPattern:[.72,0,.16,0,.6,0,.16,0,.72,0,.16,0,.6,0,.16,0],snarePattern:[0,0,0,.05,0,0,.48,0,0,0,0,.05,0,0,.48,0],hatPattern:[.1,0,.08,0,.1,0,.08,0,.1,0,.08,0,.1,0,.08,0],leadWave:"triangle",bassWave:"triangle",padWave:"sine",padChordIntervals:[0,7,10],leadGain:.06,bassGain:.1,padGain:.08,drumGain:.13,lowpassHz:2e3}},pt={[Ft]:Je(He.lobby,{bpm:84,rootMidi:52,masterGain:.12}),[tt]:Je(He.lobby,{bpm:96,rootMidi:50,masterGain:.12})},Qe=new Map;function co(e){return He[e]??He.lobby}function Ye(e){var c,s;const t=Vt(e),n=(c=e.game)==null?void 0:c.state,o=n&&typeof n=="object"&&"stage"in n&&typeof n.stage=="string"?n.stage:void 0,a=ln(t==null?void 0:t.audio,(s=e.room)==null?void 0:s.selectedGameSettings,o);if(!t||!a)return null;const r=`${t.id}:${a.profile}:${a.bpm??""}:${a.rootMidi??""}:${a.masterGain??""}:${a.crossfadeSeconds??""}`,l=Qe.get(r);if(l)return{id:r,profile:l};const p=Je(co(a.profile),{bpm:a.bpm??100,rootMidi:a.rootMidi??50,masterGain:a.masterGain??.14});return p.crossfadeSeconds=a.crossfadeSeconds,Qe.set(r,p),{id:r,profile:p}}function mt(e){return pt[e]??Qe.get(e)??pt[tt]}function ht(e){var t,n;return(t=e.room)!=null&&t.selectedGameId?((n=Ye(e))==null?void 0:n.id)??tt:Ft}function Ve(e){return 440*Math.pow(2,(e-69)/12)}function uo(e,t=.18){const n=e.createBuffer(1,Math.max(1,Math.ceil(e.sampleRate*t)),e.sampleRate),o=n.getChannelData(0);for(let a=0;a<o.length;a+=1)o[a]=Math.random()*2-1;return n}function Fe(e,t,n){const o=e.createOscillator(),a=e.createBiquadFilter(),r=e.createStereoPanner(),l=e.createGain(),p=n.attack??.01,c=n.release??.08,s=Math.max(n.time+p,n.time+n.duration-c);o.type=n.wave,o.frequency.setValueAtTime(n.frequency,n.time),a.type="lowpass",a.frequency.setValueAtTime(n.lowpassHz,n.time),r.pan.setValueAtTime(n.pan??0,n.time),l.gain.setValueAtTime(1e-4,n.time),l.gain.linearRampToValueAtTime(n.gain,n.time+p),l.gain.setValueAtTime(n.gain,s),l.gain.exponentialRampToValueAtTime(1e-4,n.time+n.duration),o.connect(a),a.connect(r),r.connect(l),l.connect(t),o.start(n.time),o.stop(n.time+n.duration+.05)}function po(e,t,n,o){const a=e.createOscillator(),r=e.createGain();a.type="sine",a.frequency.setValueAtTime(150,n),a.frequency.exponentialRampToValueAtTime(42,n+.12),r.gain.setValueAtTime(Math.max(.001,o),n),r.gain.exponentialRampToValueAtTime(1e-4,n+.18),a.connect(r),r.connect(t),a.start(n),a.stop(n+.2)}function Ne(e,t,n,o){const a=e.createBufferSource(),r=e.createBiquadFilter(),l=e.createStereoPanner(),p=e.createGain();a.buffer=n,r.type="highpass",r.frequency.setValueAtTime(o.highpassHz,o.time),l.pan.setValueAtTime(o.pan??0,o.time),p.gain.setValueAtTime(Math.max(1e-4,o.gain),o.time),p.gain.exponentialRampToValueAtTime(1e-4,o.time+o.duration),a.connect(r),r.connect(l),l.connect(p),p.connect(t),a.start(o.time),a.stop(o.time+o.duration+.02)}async function mo(e){const t=e.bars??8,n=4,o=4,a=n*o,r=t*n*o,l=60/e.bpm/o,p=60/e.bpm,c=l*r,s=44100,g=e.legato?3:0,i=new OfflineAudioContext(2,Math.max(1,Math.ceil((c+g)*s)),s),d=i.createGain(),y=i.createBiquadFilter(),v=i.createDynamicsCompressor(),x=uo(i);d.gain.value=e.masterGain,y.type="lowpass",y.frequency.value=e.lowpassHz,v.threshold.value=-18,v.knee.value=14,v.ratio.value=3.2,v.attack.value=.01,v.release.value=.18,d.connect(y),y.connect(v),v.connect(i.destination);for(let f=0;f<t;f+=1){const k=e.barProgression[f%e.barProgression.length]??0,E=f>=t/2;for(let z=0;z<e.padPattern.length;z+=1){const A=e.padPattern[z];if(A==null)continue;const j=(f*n+z)*p;for(const H of e.padChordIntervals)Fe(i,d,{time:j,duration:p*(e.legato?4.4:E?2.15:1.9),frequency:Ve(e.rootMidi+k+A+H),wave:e.padWave,gain:e.padGain/Math.max(1,e.padChordIntervals.length)*(E?1.08:1),lowpassHz:Math.max(700,e.lowpassHz-900),pan:(H-6)/16,attack:e.legato?.5:.08,release:e.legato?.8:E?.34:.28})}}for(let f=0;f<r;f+=1){const k=f*l,E=f%a,z=Math.floor(f/a),A=e.barProgression[z%e.barProgression.length]??0,j=z>=t/2,H=z===t-1,$=e.bassPattern[E],G=e.leadPattern[f%e.leadPattern.length],N=e.kickPattern[E]??0,D=e.snarePattern[E]??0,L=e.hatPattern[E]??0;if($!=null){const P=E===0?1.12:1;Fe(i,d,{time:k,duration:l*(e.legato?7:2.6),frequency:Ve(e.rootMidi-12+A+$),wave:e.bassWave,gain:e.bassGain*P,lowpassHz:Math.max(420,e.lowpassHz-1150),pan:-.08,attack:.01,release:.12})}if(G!=null){const P=!e.legato&&j&&E%8===0?12:0,M=j&&E>=8?1.08:1;Fe(i,d,{time:k,duration:l*(e.legato?5:j&&E>=12?2.3:1.8),frequency:Ve(e.rootMidi+12+A+G+P),wave:e.leadWave,gain:e.leadGain*M,lowpassHz:Math.max(1e3,e.lowpassHz+900),pan:(E+z)%2===0?-.12:.12,attack:e.legato?.035:.008,release:e.legato?.45:.1})}N>0&&po(i,d,k,e.drumGain*N*(j?1.04:1)),D>0&&Ne(i,d,x,{time:k,gain:e.drumGain*D*.7*(j?1.05:1),duration:.13,highpassHz:1600,pan:.06}),L>0&&Ne(i,d,x,{time:k,gain:e.drumGain*L*.34,duration:.05,highpassHz:4800,pan:-.08}),!e.legato&&H&&E>=12&&E%2===1&&Ne(i,d,x,{time:k,gain:e.drumGain*.05,duration:.04,highpassHz:5400,pan:.08})}const h=await i.startRendering();if(!g)return h;const w=Math.ceil(c*s),u=i.createBuffer(2,w,s);for(let f=0;f<2;f++){const k=h.getChannelData(f),E=u.getChannelData(f);E.set(k.subarray(0,w));for(let z=w;z<k.length;z++)E[z-w]+=k[z]}return u}class ho{constructor(t){I(this,"bufferCache",new Map);I(this,"unsubscribe");I(this,"visibilityHandler",()=>{var t,n;if(document.hidden){(t=this.audioContext)==null||t.suspend();return}this.unlocked&&((n=this.audioContext)==null||n.resume(),this.syncTrack())});I(this,"audioContext",null);I(this,"masterGain",null);I(this,"currentSource",null);I(this,"currentTrackGain",null);I(this,"currentTrackId",null);I(this,"desiredTrackId");I(this,"unlocked",!1);I(this,"disposed",!1);I(this,"unlockCleanup",null);this.client=t,Ye(t.getState()),this.desiredTrackId=ht(t.getState()),this.unsubscribe=t.subscribe(n=>{Ye(n),this.desiredTrackId=ht(n),this.syncTrack()}),this.unlockCleanup=this.installUnlockListeners(),document.addEventListener("visibilitychange",this.visibilityHandler)}dispose(){var t,n,o,a;this.disposed=!0,this.unsubscribe(),(t=this.unlockCleanup)==null||t.call(this),this.unlockCleanup=null,document.removeEventListener("visibilitychange",this.visibilityHandler),this.currentTrackGain&&this.audioContext&&(this.currentTrackGain.gain.cancelScheduledValues(this.audioContext.currentTime),this.currentTrackGain.gain.setTargetAtTime(1e-4,this.audioContext.currentTime,.05)),(n=this.currentSource)==null||n.stop(),this.currentSource=null,this.currentTrackGain=null,(o=this.masterGain)==null||o.disconnect(),this.masterGain=null,(a=this.audioContext)==null||a.close(),this.audioContext=null}installUnlockListeners(){const t=()=>{this.unlockAudio()};for(const n of ut)window.addEventListener(n,t,{passive:!0});return()=>{for(const n of ut)window.removeEventListener(n,t)}}async unlockAudio(){var n;if(this.disposed||this.unlocked)return;await this.ensureAudioContext().resume(),this.unlocked=!0,(n=this.unlockCleanup)==null||n.call(this),this.unlockCleanup=null,await this.syncTrack()}ensureAudioContext(){return this.audioContext&&this.masterGain?this.audioContext:(this.audioContext=new AudioContext,ro(this.audioContext),this.masterGain=this.audioContext.createGain(),this.masterGain.gain.value=Dt(),this.masterGain.connect(this.audioContext.destination),this.audioContext)}applyVolume(t){if(!this.masterGain||!this.audioContext)return;const n=this.audioContext.currentTime;this.masterGain.gain.cancelScheduledValues(n),this.masterGain.gain.setTargetAtTime(t,n,.02)}async syncTrack(){if(!this.unlocked||this.disposed)return;const t=this.ensureAudioContext();if(document.hidden||this.currentTrackId===this.desiredTrackId&&this.currentSource)return;const n=this.desiredTrackId,o=await this.getTrackBuffer(n);if(this.disposed||!this.unlocked||document.hidden||n!==this.desiredTrackId||this.currentTrackId===n&&this.currentSource)return;const a=t.createGain(),r=t.createBufferSource(),l=t.currentTime+.03,p=this.currentSource,c=this.currentTrackGain,s=Math.min(8,Math.max(.1,mt(n).crossfadeSeconds??.45));r.buffer=o,r.loop=!0,a.gain.setValueAtTime(1e-4,t.currentTime),a.gain.linearRampToValueAtTime(1,l+s),r.connect(a),a.connect(this.masterGain),r.onended=()=>{r.disconnect(),a.disconnect()},r.start(l),c&&(c.gain.cancelScheduledValues(t.currentTime),c.gain.setValueAtTime(Math.max(1e-4,c.gain.value||1e-4),t.currentTime),c.gain.linearRampToValueAtTime(1e-4,l+s)),p&&p.stop(l+s+.05),this.currentSource=r,this.currentTrackGain=a,this.currentTrackId=n}getTrackBuffer(t){const n=this.bufferCache.get(t);if(n)return n;const o=mt(t),a=mo(o);return this.bufferCache.set(t,a),a}}const Nt="open-party-lab.host-music-volume",Ze=.6;let ge=null;function Ot(e){return Number.isFinite(e)?Math.max(0,Math.min(1,e)):Ze}function Dt(){if(typeof window>"u"||typeof window.localStorage>"u")return Ze;const e=window.localStorage.getItem(Nt);return e===null?Ze:Ot(Number(e))}function go(e){const t=Ot(e);return typeof window<"u"&&typeof window.localStorage<"u"&&window.localStorage.setItem(Nt,String(t)),ge==null||ge.applyVolume(t),t}function fo(e){if(typeof window>"u"||typeof document>"u")return()=>{};const t=new ho(e);return ge=t,()=>{ge===t&&(ge=null),t.dispose()}}const bo={boot:"BootScene"};function yo(e,t){var c;const n=new bn(e,"host-router","host-router");let o=null,a=null,r=null;const l=document.createElement("div");l.dataset.hostGameSurface="",Object.assign(l.style,{position:"fixed",inset:"0",display:"none",overflow:"hidden"}),(c=document.getElementById("app"))==null||c.appendChild(l);const p=t.subscribe(s=>{var x,h,w,u,f;const g=performance.now(),i=Mt(s),d=i.kind==="game"&&!i.game.mountDom?i.game.sceneKey??null:i.kind==="boot"?bo.boot:null,y=i.kind==="game"&&i.game.mountDom?i.game:null,v=d!==o;(y==null?void 0:y.id)!==a&&(r==null||r(),r=null,l.replaceChildren(),a=(y==null?void 0:y.id)??null,y!=null&&y.mountDom&&(r=y.mountDom(l,t))),l.style.display=y?"block":"none";for(const k of e.scene.getScenes(!0))k.scene.key!==d&&e.scene.stop(k.scene.key);d&&!e.scene.isActive(d)&&e.scene.start(d),o=d,e.canvas.style.visibility=d?"visible":"hidden",n.sample({timingsMs:{route:performance.now()-g},counters:{activeScenes:e.scene.getScenes(!0).length,players:((x=s.room)==null?void 0:x.players.length)??0},tags:{roomCode:((h=s.room)==null?void 0:h.code)??null,gameId:((w=s.room)==null?void 0:w.selectedGameId)??null,phase:((u=s.game)==null?void 0:u.phase)??((f=s.room)==null?void 0:f.lifecycle)??null,sceneKey:y?`dom:${y.id}`:d??"shell"},flags:{sceneChanged:v}})});return()=>{n.clear(),p(),r==null||r(),l.remove()}}const vo={connected:!1,room:null,game:null,scoreboard:null,error:null,preferredLanguage:Tt(),preferredLobbyScreen:null,sceneOverride:null};function xo(e,t){return!e||e.currentRound?t==="catalog"?"catalog":null:"catalog"}class ko{constructor(t,n=null){I(this,"listeners",new Set);I(this,"socket");I(this,"state",vo);I(this,"roomRequested",!1);I(this,"autoGameApplied",!1);I(this,"listenersBound",!1);I(this,"notifyScheduled",!1);I(this,"serverClock",new sn);I(this,"stopClockSync");I(this,"themeChanged",!1);this.serverUrl=t,this.requestedRoomCode=n,this.socket=wt(t,{path:"/opl/socket.io",autoConnect:!1,timeout:5e3,reconnection:!0,reconnectionAttempts:1/0,reconnectionDelay:500,reconnectionDelayMax:3e3,transports:["websocket","polling"],tryAllTransports:!0})}connect(){if(this.listenersBound){this.socket.connect();return}this.listenersBound=!0,typeof document<"u"&&(document.documentElement.lang=this.state.preferredLanguage),this.socket.on("server:hello",({serverTime:n})=>{this.serverClock.initialize(n)}),this.socket.on("connect",()=>{var n;(n=this.stopClockSync)==null||n.call(this),this.stopClockSync=dn(this.serverClock,o=>{this.socket.timeout(3e3).emit("server:time",{},(a,r)=>{a||o(r)})}),this.updateState({connected:!1,error:null}),this.requestHostRoom()}),this.socket.on("disconnect",n=>{var o;(o=this.stopClockSync)==null||o.call(this),this.roomRequested=!1,this.updateState({connected:!1}),n==="io server disconnect"&&this.socket.connect()}),this.socket.on("connect_error",n=>{this.updateState({connected:!1,error:`${F(this.state.preferredLanguage).connectionFailed}: ${n.message}`})}),this.socket.on("room:state",({room:n})=>{var o;if(Ce(n.language),this.themeChanged=lt(n.theme)||this.themeChanged,this.updateState({room:n,preferredLanguage:n.language,game:n.currentRound?this.state.game:null,preferredLobbyScreen:xo(n,this.state.preferredLobbyScreen),sceneOverride:n&&!Ge(n)?this.state.sceneOverride:null}),!this.autoGameApplied&&!n.selectedGameId&&typeof window<"u"){const a=(o=new URLSearchParams(window.location.search).get("game"))==null?void 0:o.trim();a&&n.availableGames.some(r=>r.id===a)&&(this.autoGameApplied=!0,this.selectGame(a))}}),this.socket.on("game:state",({game:n})=>{this.updateState({game:n})}),this.socket.on("game:patch",n=>{const o=wo(this.state.game,n);o&&this.updateState({game:o})}),this.socket.on("scoreboard:state",n=>{this.updateState({scoreboard:n})}),this.socket.on("room:error",({message:n})=>{this.updateState({error:n})}),this.socket.on("room:closed",({reason:n,message:o})=>{this.updateState({room:null,game:null,scoreboard:null,error:o}),window.location.replace(`/opl/?closed=${encodeURIComponent(n)}`)});const t=()=>{document.visibilityState==="visible"&&!this.socket.connected&&this.socket.connect()};window.addEventListener("online",t),document.addEventListener("visibilitychange",t),this.socket.connect()}subscribe(t){return this.listeners.add(t),t(this.state),()=>this.listeners.delete(t)}getState(){return this.state}consumeThemeChange(){const t=this.themeChanged;return this.themeChanged=!1,t}setTheme(t){var o;const n=(o=this.state.room)==null?void 0:o.code;n&&this.socket.emit("room:set-theme",{roomCode:n,theme:t},a=>{if(!a.ok){this.updateState({error:a.error});return}lt(a.data.room.theme),this.themeChanged=!0,this.updateState({room:a.data.room,error:null})})}selectGame(t){var o;const n=(o=this.state.room)==null?void 0:o.code;n&&(this.updateState({sceneOverride:null,preferredLobbyScreen:"catalog",error:null}),this.socket.emit("game:select",{roomCode:n,gameId:t}))}sendGameHostAction(t,n){var a;const o=(a=this.state.room)==null?void 0:a.code;o&&this.socket.emit("game:host-action",{roomCode:o,gameId:t,action:n})}setLanguage(t){var o;Ce(t),this.updateState({preferredLanguage:t});const n=(o=this.state.room)==null?void 0:o.code;n&&this.socket.emit("room:set-language",{roomCode:n,language:t},a=>{if(!a.ok){this.updateState({error:a.error});return}Ce(a.data.room.language),this.updateState({room:a.data.room,preferredLanguage:a.data.room.language,error:null})})}resolveHostControl(t,n){var a;const o=(a=this.state.room)==null?void 0:a.code;o&&this.socket.emit("host-control:resolve",{roomCode:o,playerId:t,grant:n},r=>{if(!r.ok){this.updateState({error:r.error});return}this.updateState({room:r.data.room,error:null})})}reclaimHostControl(){var n;const t=(n=this.state.room)==null?void 0:n.code;t&&this.socket.emit("host-control:release",{roomCode:t},o=>{if(!o.ok){this.updateState({error:o.error});return}this.updateState({room:o.data.room,error:null})})}getServerTime(){return this.serverClock.now()}async extendRoomLifetime(){var o,a;const t=(o=this.state.room)==null?void 0:o.code,n=F(((a=this.state.room)==null?void 0:a.language)??this.state.preferredLanguage);return!t||!this.socket.connected?n.tryAgainOffline:new Promise(r=>{this.socket.timeout(8e3).emit("room:extend-lifetime",{roomCode:t},(l,p)=>{if(l){r(n.tryAgainTimeout);return}if(!p.ok){r(p.error);return}this.updateState({room:p.data.room,error:null}),r(null)})})}kickPlayer(t){var o;const n=(o=this.state.room)==null?void 0:o.code;n&&this.socket.emit("player:kick",{roomCode:n,playerId:t},a=>{if(!a.ok){this.updateState({error:a.error});return}this.updateState({room:a.data.room,error:null})})}startRound(){const t=this.state.room,n=t==null?void 0:t.code;if(!n)return;const o=this.getSelectedGame();if((o==null?void 0:o.roundCompletionMode)==="wait_for_ready"){this.updateState({sceneOverride:null});return}this.updateState({sceneOverride:null}),this.socket.emit("round:start",{roomCode:n})}async savePerfLog(t){try{const n=await fetch(new URL("/debug/perf-log",this.serverUrl),{method:"POST",headers:{"content-type":"application/json; charset=utf-8"},body:JSON.stringify(t)}),o=await n.json();return n.ok?{ok:!0,file:o.file}:{ok:!1,error:o.error??`HTTP ${n.status}`}}catch(n){return{ok:!1,error:n instanceof Error?n.message:"Unbekannter Fehler"}}}returnToGameSelection(){const t=this.state.room;if(!t)return;const n=(o=t)=>{this.socket.emit("game:select",{roomCode:o.code,gameId:null}),this.updateState({room:{...o,selectedGameId:null,currentRound:null},game:null,sceneOverride:"catalog",preferredLobbyScreen:"catalog",error:null})};if(t.currentRound&&t.currentRound.phase!=="finished"){this.socket.emit("round:abort",{roomCode:t.code},o=>{if(!o.ok){this.updateState({error:o.error});return}n(o.data.room)});return}n()}updateState(t){this.state={...this.state,...t},t.preferredLanguage&&typeof document<"u"&&(document.documentElement.lang=t.preferredLanguage),this.scheduleNotifyListeners()}scheduleNotifyListeners(){if(this.notifyScheduled)return;this.notifyScheduled=!0;const t=()=>{this.notifyScheduled=!1;for(const n of this.listeners)n(this.state)};if(typeof window<"u"&&typeof window.requestAnimationFrame=="function"){window.requestAnimationFrame(t);return}setTimeout(t,0)}requestHostRoom(){var n;if(this.roomRequested)return;this.roomRequested=!0;const t=this.socket.id;this.socket.timeout(8e3).emit("room:create",{hostName:"Host Screen",language:this.state.preferredLanguage,roomCode:((n=this.state.room)==null?void 0:n.code)??this.requestedRoomCode??void 0},(o,a)=>{if(this.socket.id===t){if(this.roomRequested=!1,o){this.socket.connected&&setTimeout(()=>this.requestHostRoom(),2e3);return}if(!a.ok){this.updateState({error:a.error});return}Ce(a.data.room.language),this.updateState({connected:!0,room:a.data.room,preferredLanguage:a.data.room.language,error:null})}})}getSelectedGame(){const t=this.state.room;if(t!=null&&t.selectedGameId)return t.availableGames.find(n=>n.id===t.selectedGameId)}}function wo(e,t){var a;if(!e||t.replace||t.gameId!==e.gameId||t.roundNumber!==e.roundNumber||t.phase!==e.phase)return null;const n=(a=At[t.gameId])==null?void 0:a.applyHostPatch;if(!n)return null;const o=n(e.state,t.patch);return o==null?null:{...e,updatedAt:t.updatedAt,message:t.message,state:o}}function So(e){return!e.room}function Co(e){const t=document.createElement("aside");fe(t),U(t,{position:"fixed",top:S.offset.edge,left:S.offset.edge,zIndex:S.zIndex.join,maxWidth:"min(320px, calc(100vw - 24px))",pointerEvents:"auto",display:"grid",gap:"10px"});let n=!1;const o=document.createElement("button");o.type="button",o.title="Handy-Controller anzeigen",o.setAttribute("aria-label","Handy-Controller anzeigen"),o.innerHTML=`
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
      <path d="M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
      <path d="M10 6h4" />
      <path d="M11 18h2" />
      <path d="M9 9h2v2H9z" />
      <path d="M13 9h2v2h-2z" />
      <path d="M9 13h2v2H9z" />
      <path d="M13 13h2" />
      <path d="M15 13v2" />
    </svg>
  `,U(o,{display:"none",justifySelf:"start",width:"44px",height:"44px",padding:"0",border:S.border.subtle,borderRadius:S.radius.pill,background:"var(--surface)",boxShadow:S.shadow.dock,color:"var(--accent-strong)",fontFamily:"var(--font-display)",fontSize:"16px",cursor:"pointer",placeItems:"center",touchAction:"manipulation"}),t.appendChild(o);const a=Ee("paper");t.appendChild(a);const r=document.createElement("div");r.style.display="flex",r.style.alignItems="center",r.style.justifyContent="space-between",r.style.gap="12px",a.appendChild(r);const l=document.createElement("strong");l.textContent="Handy-Controller",l.style.fontSize="20px",r.appendChild(l);const p=de("Verstecken");p.style.background="var(--surface-muted)",r.appendChild(p);const c=document.createElement("p");c.style.margin="0",c.style.fontSize="14px",c.style.lineHeight="1.4",a.appendChild(c);const s=We("paper");s.style.fontSize="34px",s.style.fontWeight="900",s.style.letterSpacing="0.18em",s.style.textAlign="center",s.style.padding="8px 10px",a.appendChild(s);const g=document.createElement("canvas");g.style.width="100%",g.style.height="auto",g.style.borderRadius=S.radius.section,g.style.background=Le.light.color.surfaceRaised,g.style.border=S.border.subtle,g.style.padding="10px",a.appendChild(g);const i=document.createElement("a");i.target="_blank",i.rel="noreferrer",i.style.fontSize="12px",i.style.lineHeight="1.4",i.style.color="var(--accent-strong)",i.style.wordBreak="break-all",a.appendChild(i);const d=document.createElement("small");d.textContent="Am Handy immer den angezeigten Controller-Link oder QR-Code verwenden.",d.style.color="var(--muted)",d.style.lineHeight="1.4",a.appendChild(d);function y(x){t.style.display=x?"grid":"none",t.style.pointerEvents=x?"auto":"none",t.style.left=n?"":S.offset.edge,t.style.right=n?S.offset.edge:"",t.style.justifyItems=n?"end":"stretch",o.style.display=x&&n?"grid":"none",a.style.display=x&&!n?"grid":"none"}o.addEventListener("click",()=>{n=!1,y(!0)}),p.addEventListener("click",()=>{n=!0,y(!0)}),document.body.appendChild(t);const v=e.subscribe(x=>{const h=x.room,w=So(x),u=F((h==null?void 0:h.language)??x.preferredLanguage);if(o.title=u.showPhoneController,o.setAttribute("aria-label",u.showPhoneController),l.textContent=u.phoneController,p.textContent=u.hide,d.textContent=u.hostPageHint,y(w),!h){c.textContent=x.connected?u.hostCreatingRoom:u.hostConnecting,s.textContent="----",g.style.display="none",i.style.display="none",d.style.display="none",i.textContent="",i.removeAttribute("href");const f=g.getContext("2d");f==null||f.clearRect(0,0,g.width,g.height);return}s.style.display=io(x).roomCode?"block":"none",w&&(c.textContent=u.scanQr,s.textContent=h.code,g.style.display="block",i.style.display="block",d.style.display="block",i.textContent=h.joinUrl,i.href=h.joinUrl,et.toCanvas(g,h.joinUrl,{margin:1,width:176,color:{dark:Le.light.color.text,light:Le.light.color.surfaceRaised}}))});return()=>{v(),t.remove()}}function Lo(e){const t=document.createElement("div");U(t,{position:"fixed",top:S.offset.edge,left:"50%",transform:"translateX(-50%)",zIndex:S.zIndex.controls,display:"none",width:"min(460px, calc(100vw - 32px))",pointerEvents:"auto"});const n=Ee("paper");n.style.gap="10px",t.appendChild(n);const o=document.createElement("strong");o.style.fontFamily="var(--font-display)",o.style.fontSize="20px",n.appendChild(o);const a=document.createElement("p");a.style.margin="0",a.style.fontSize="15px",a.style.lineHeight="1.4",n.appendChild(a);const r=document.createElement("small");r.style.color="var(--muted)",r.style.lineHeight="1.4",n.appendChild(r);const l=document.createElement("div");l.style.display="flex",l.style.gap="8px",l.style.flexWrap="wrap",n.appendChild(l);const p=de("","accent"),c=de("","neutral");l.append(p,c);let s=null;p.addEventListener("click",()=>{s&&e.resolveHostControl(s,!0)}),c.addEventListener("click",()=>{s&&e.resolveHostControl(s,!1)}),document.body.appendChild(t);const g=e.subscribe(i=>{var x,h,w;const d=F(((x=i.room)==null?void 0:x.language)??i.preferredLanguage),y=((h=i.room)==null?void 0:h.hostControl.pendingRequest)??null,v=((w=i.room)==null?void 0:w.pausedBy)??null;if(s=(y==null?void 0:y.playerId)??null,y){t.style.display="block",l.style.display="flex",o.textContent=d.hostControlRequestTitle,a.textContent=d.hostControlRequestBody(y.playerName),r.textContent=d.hostControlRequestHint,p.textContent=d.hostControlAllow,c.textContent=d.hostControlDeny;return}if(v){t.style.display="block",l.style.display="none",o.textContent=d.roundPausedTitle,a.textContent=v.playerName?d.roundPausedByPlayer(v.playerName):d.roundPausedByScreen,r.textContent=d.roundPausedHint;return}t.style.display="none"});return()=>{g(),t.remove()}}function Eo(e){const t=document.createElement("aside");t.className="opl-room-expiry",t.setAttribute("aria-live","polite"),fe(t),U(t,{position:"fixed",top:"18px",left:"50%",transform:"translateX(-50%)",zIndex:S.zIndex.controls,width:"min(480px, calc(100vw - 36px))"});const n=Ee("paper"),o=document.createElement("strong"),a=document.createElement("div"),r=document.createElement("div");r.setAttribute("role","status"),r.style.color="var(--danger)";const l=de("","accent");n.append(o,a,r,l),t.append(n),document.body.append(t);let p=!1,c=null,s=0,g,i=!1;const d=()=>{var k,E,z,A;const x=e.getState();g!==((k=x.room)==null?void 0:k.code)&&(g=(E=x.room)==null?void 0:E.code,c=null,s=0);const h=F(((z=x.room)==null?void 0:z.language)??x.preferredLanguage),w=(((A=x.room)==null?void 0:A.expiresAt)??0)-e.getServerTime(),u=Date.now()<s;t.hidden=!x.room||x.room.expiresAt===null||!u&&!p&&(w<=0||w>Cn),o.textContent=u?h.roomExpiryExtended:h.roomExpiryTitle;const f=Math.max(0,Math.ceil(w/1e3));a.textContent=h.roomExpiryCountdown(`${Math.floor(f/60)}:${String(f%60).padStart(2,"0")}`),a.hidden=u,l.hidden=u,l.disabled=p||!x.connected,l.textContent=p?h.roomExpiryExtending:h.roomExpiryExtend,r.textContent=c??(x.connected?"":h.connectionMissing),r.hidden=!r.textContent};l.addEventListener("click",async()=>{var w;if(p)return;p=!0,c=null,d();const x=g,h=await e.extendRoomLifetime();i||(p=!1,x===((w=e.getState().room)==null?void 0:w.code)&&(c=h,h||(s=Date.now()+5e3)),d())});const y=e.subscribe(d),v=window.setInterval(d,1e3);return()=>{i=!0,y(),window.clearInterval(v),t.remove()}}const Wt="open-party-lab.host-fps",ke="open-party-lab.host-controls-open",Ro=[30,60];function Ie(){return typeof window<"u"&&typeof window.localStorage<"u"}function zo(e,t){if(!Ie())return t;const n=Number(window.localStorage.getItem(e));return Number.isFinite(n)?n:t}function Po(e,t){Ie()&&window.localStorage.setItem(e,String(t))}function To(e,t){if(!Ie())return t;const n=window.localStorage.getItem(e);return n===null?t:n==="1"}function Me(e,t){Ie()&&window.localStorage.setItem(e,t?"1":"0")}function Ao(e){return e>=60?60:30}function Kt(){return Ao(zo(Wt,30))}function Ut(e){return e===60?{fpsLimit:0,targetFps:60,hasFpsLimit:!1,limitRateMs:0,targetDeltaMs:1e3/60,smoothStep:!0}:{fpsLimit:30,targetFps:30,hasFpsLimit:!0,limitRateMs:1e3/30,targetDeltaMs:1e3/30,smoothStep:!1}}function Mo(e){const t=Ut(e);return{target:t.targetFps,limit:t.fpsLimit,min:20,smoothStep:t.smoothStep,forceSetTimeOut:!1}}function Xe(e,t){var a,r,l;const n=Ut(t),o=e.loop;o.fpsLimit=n.fpsLimit,o.targetFps=n.targetFps,o.hasFpsLimit=n.hasFpsLimit,o._limitRate=n.limitRateMs,o._target=n.targetDeltaMs,o.smoothStep=n.smoothStep,(a=o.resetDelta)==null||a.call(o),o.running&&((r=o.sleep)==null||r.call(o),(l=o.wake)==null||l.call(o,!0))}function $o(e,t){let n=!1,o=To(ke,!1),a=Kt(),r=t.getState();const l=document.createElement("aside");fe(l),U(l,{position:"fixed",right:S.offset.edge,bottom:S.offset.dockBottom,zIndex:S.zIndex.controls,pointerEvents:"none",display:"flex",flexDirection:"column",alignItems:"flex-end",gap:"12px"});const c=St("Host-Steuerung",`
    <svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">
      <path d="M9.7 4.2 12 2.9l2.3 1.3.7 2.1 2.2.5 1.3 2.3-1.5 1.7.1 2.4 1.4 1.8-1.3 2.3-2.2.5-.7 2.1L12 21.1l-2.3-1.3-.7-2.1-2.2-.5-1.3-2.3 1.4-1.8.1-2.4-1.5-1.7 1.3-2.3 2.2-.5.7-2.1Z" />
      <circle cx="12" cy="12" r="3.35" />
      <path d="M12 8.65v1.2M15.35 12h-1.2M12 15.35v-1.2M8.65 12h1.2" opacity="0.78" />
    </svg>
  `);c.style.pointerEvents="auto",l.appendChild(c);const s=Ee("dark");U(s,{pointerEvents:"auto",display:o?"grid":"none",width:"min(396px, calc(100vw - 24px))",maxHeight:"calc(100vh - 32px)",overflowY:"auto"}),l.insertBefore(s,c);const g=document.createElement("div");g.style.display="flex",g.style.alignItems="start",g.style.justifyContent="space-between",g.style.gap="12px",s.appendChild(g);const i=document.createElement("div");i.style.display="grid",i.style.gap="4px",g.appendChild(i);const d=document.createElement("strong");d.textContent="Host-Steuerung",d.style.fontFamily=R.titleFont,d.style.fontSize="20px",d.style.letterSpacing="0.02em",i.appendChild(d);const y=document.createElement("div");y.style.fontSize="12px",y.style.color="var(--muted)",y.textContent="FPS, Spieler und Schnellzugriff",i.appendChild(y);const v=de("Schliessen");g.appendChild(v);const x=document.createElement("div");x.style.display="grid",x.style.gridTemplateColumns="1fr auto",x.style.gap="10px",s.appendChild(x);const h=We("dark");h.style.padding="10px 12px",h.style.fontFamily=R.monoFont,h.style.fontSize="26px",h.style.fontWeight="800",h.style.letterSpacing="0.14em",h.style.textAlign="center",h.style.display="flex",h.style.alignItems="center",h.style.justifyContent="space-between",h.style.gap="12px",h.style.gridColumn="1 / -1",x.appendChild(h);const w=document.createElement("span");w.style.minWidth="0",w.style.overflowWrap="anywhere",h.appendChild(w);const u=document.createElement("img");u.width=132,u.height=132,U(u,{display:"none",flexShrink:"0",background:"#ffffff"}),h.appendChild(u);let f=null;const k=We("dark");k.style.display="grid",k.style.alignContent="center",k.style.justifyItems="end",k.style.padding="10px 12px",k.style.fontSize="12px",k.style.color="var(--muted)",k.style.textAlign="right",k.style.whiteSpace="pre-line",k.style.gridColumn="1 / -1",x.appendChild(k);const E=de("","neutral");s.appendChild(E),E.addEventListener("click",()=>{t.returnToGameSelection(),o=!1,Me(ke,!1),ie()});const z=document.createElement("section");z.style.display="grid",z.style.gap="8px",s.appendChild(z);const A=document.createElement("div");A.textContent="FPS",A.style.fontSize="12px",A.style.letterSpacing="0.12em",A.style.textTransform="uppercase",A.style.color="var(--muted)",z.appendChild(A);const j=document.createElement("div");j.style.display="grid",j.style.gridTemplateColumns="repeat(2, minmax(0, 1fr))",j.style.gap="8px",z.appendChild(j);const H=new Map;for(const b of Ro){const m=document.createElement("button");m.type="button",m.textContent=`${b}`,m.style.padding="14px 12px",m.style.borderRadius="16px",m.style.border=S.border.subtle,m.style.background=R.panelMuted,m.style.color=R.text,m.style.fontFamily=R.titleFont,m.style.fontSize="18px",m.style.fontWeight="800",m.style.letterSpacing="0.06em",m.style.cursor="pointer",m.style.minHeight="52px",j.appendChild(m),H.set(b,m),m.addEventListener("click",()=>{a!==b&&(a=b,Po(Wt,b),Xe(e,b),ie())})}const $=document.createElement("section");$.style.display="grid",$.style.gap="8px",s.appendChild($);const G=document.createElement("div");G.style.display="flex",G.style.alignItems="baseline",G.style.justifyContent="space-between",G.style.gap="12px",$.appendChild(G);const N=document.createElement("div");N.style.fontSize="12px",N.style.letterSpacing="0.12em",N.style.textTransform="uppercase",N.style.color="var(--muted)",G.appendChild(N);const D=document.createElement("output");D.style.fontFamily=R.monoFont,D.style.fontSize="16px",D.style.color=R.text,G.appendChild(D);const L=document.createElement("input");L.type="range",L.min="0",L.max="100",L.step="5",L.value=String(Math.round(Dt()*100)),L.style.width="100%",L.style.minHeight="40px",L.style.accentColor=R.accent,L.style.cursor="pointer",$.appendChild(L);function P(){const b=Number(L.value);D.textContent=b===0?"—":`${b}%`}L.addEventListener("input",()=>{go(Number(L.value)/100),P()}),P();const M=document.createElement("section");M.style.display="grid",M.style.gap="8px",s.appendChild(M);const O=document.createElement("div");O.style.display="flex",O.style.alignItems="baseline",O.style.justifyContent="space-between",O.style.gap="12px",M.appendChild(O);const _=document.createElement("div");_.style.fontSize="12px",_.style.letterSpacing="0.12em",_.style.textTransform="uppercase",_.style.color="var(--muted)",O.appendChild(_);const J=document.createElement("output");J.style.fontFamily=R.monoFont,J.style.fontSize="16px",J.style.color=R.text,O.appendChild(J);const q=document.createElement("input");q.type="range",q.min="0",q.max="100",q.step="5",q.value=String(Math.round(qt()*100)),q.style.width="100%",q.style.minHeight="40px",q.style.accentColor=R.accent,q.style.cursor="pointer",M.appendChild(q);const te=()=>{const b=Number(q.value);J.textContent=b===0?"—":`${b}%`};q.addEventListener("input",()=>{so(Number(q.value)/100),te()}),te();const ne=document.createElement("section");ne.style.display="grid",ne.style.gap="8px",s.appendChild(ne);const ee=document.createElement("div");ee.style.fontSize="12px",ee.style.letterSpacing="0.12em",ee.style.textTransform="uppercase",ee.style.color="var(--muted)",ne.appendChild(ee);const be=document.createElement("div");be.style.display="grid",be.style.gridTemplateColumns="repeat(2, minmax(0, 1fr))",be.style.gap="8px",ne.appendChild(be);const nt=new Map;for(const b of mn){const m=document.createElement("button");m.type="button",m.style.padding="13px 12px",m.style.borderRadius="14px",m.style.border=S.border.subtle,m.style.background=R.panelMuted,m.style.color=R.text,m.style.fontFamily=R.titleFont,m.style.fontSize="16px",m.style.fontWeight="800",m.style.cursor="pointer",m.style.minHeight="48px",be.appendChild(m),nt.set(b,m),m.addEventListener("click",()=>t.setTheme(b))}const ye=document.createElement("section");ye.style.display="grid",ye.style.gap="8px",s.appendChild(ye);const ce=document.createElement("div");ce.style.fontSize="12px",ce.style.letterSpacing="0.12em",ce.style.textTransform="uppercase",ce.style.color="var(--muted)",ye.appendChild(ce);const ve=document.createElement("div");ve.style.display="grid",ve.style.gridTemplateColumns="repeat(2, minmax(0, 1fr))",ve.style.gap="8px",ye.appendChild(ve);const ot=new Map;for(const b of vt){const m=document.createElement("button");m.type="button",m.textContent=xt[b],m.style.padding="13px 12px",m.style.borderRadius="14px",m.style.border=S.border.subtle,m.style.background=R.panelMuted,m.style.color=R.text,m.style.fontFamily=R.titleFont,m.style.fontSize="16px",m.style.fontWeight="800",m.style.cursor="pointer",m.style.minHeight="48px",ve.appendChild(m),ot.set(b,m),m.addEventListener("click",()=>{t.setLanguage(b)})}const re=document.createElement("section");re.style.display="none",re.style.gap="8px",s.appendChild(re);const ue=document.createElement("div");ue.style.fontSize="12px",ue.style.letterSpacing="0.12em",ue.style.textTransform="uppercase",ue.style.color="var(--muted)",re.appendChild(ue);const Re=document.createElement("div");Re.style.fontSize="14px",Re.style.lineHeight="1.4",re.appendChild(Re);const Be=de("","danger");Be.addEventListener("click",()=>t.reclaimHostControl()),re.appendChild(Be);const pe=document.createElement("section");pe.style.display="grid",pe.style.gap="8px",s.appendChild(pe);const le=document.createElement("div");le.style.display="flex",le.style.alignItems="center",le.style.justifyContent="space-between",le.style.gap="12px",pe.appendChild(le);const se=document.createElement("div");se.textContent="Spieler",se.style.fontSize="12px",se.style.letterSpacing="0.12em",se.style.textTransform="uppercase",se.style.color="var(--muted)",le.appendChild(se);const ze=document.createElement("div");ze.style.fontSize="12px",ze.style.color="var(--muted)",le.appendChild(ze);const me=document.createElement("div");me.style.display="grid",me.style.gap="8px",pe.appendChild(me);const xe=document.createElement("div");xe.style.fontSize="12px",xe.style.color="var(--muted)",xe.style.lineHeight="1.4",pe.appendChild(xe);function _t(b){s.style.display=o?"grid":"none",Ct(c,{active:o,label:b});const m=document.documentElement.getAttribute(je)==="on";c.style.display=m?"none":"grid"}function Pe(){var b;return((b=r.room)==null?void 0:b.language)??r.preferredLanguage}function Jt(b){var W;const m=((W=r.room)==null?void 0:W.hostControl.holderName)??null;re.style.display=m?"grid":"none",m&&(ue.textContent=b.hostControlDelegatedTitle,Re.textContent=b.hostControlDelegatedBody(m),Be.textContent=b.hostControlReclaim)}function Qt(){var oe;const b=F(Pe()),m=r.room,W=(m==null?void 0:m.selectedGameId)??null,Z=W?((oe=m==null?void 0:m.availableGames.find(X=>X.id===W))==null?void 0:oe.displayName)??b.noGame:b.noGame,B=((m==null?void 0:m.players)??[]).filter(X=>X.connected).length,T=(m==null?void 0:m.players.length)??0,K=Rt(m)??"lobby";w.textContent=`${b.roomCode}
${(m==null?void 0:m.code)??"----"}`,u.alt=b.scanQr;const Q=(m==null?void 0:m.joinUrl)??null;Q!==f&&(f=Q,u.style.display="none",u.removeAttribute("src"),Q&&et.toDataURL(Q,{width:264,margin:4,errorCorrectionLevel:"M",color:{dark:"#000000",light:"#ffffff"}}).then(X=>{n||f!==Q||(u.src=X,u.style.display="block")}).catch(()=>{!n&&f===Q&&(f=null)})),h.style.whiteSpace="pre-line",h.style.fontSize="20px",E.textContent=`${b.backToMenu} (G)`,E.disabled=!m,h.style.opacity=m?"1":"0.65",k.textContent=m?`${Z}
${B}/${T} ${b.players.toLowerCase()} | ${b.lifecycle(K)}`:r.connected?`${b.connected}
${b.waitingForRoom}`:`${b.offline}
${b.connectionMissing}`}function Yt(){const b=F(Pe()),m=r.room,W=(m==null?void 0:m.players)??[],Z=W.filter(T=>T.connected).length,B=zt(m);if(ze.textContent=`${Z}/${W.length}`,me.replaceChildren(),xe.textContent=B?b.moderationAllowed:b.moderationLocked,W.length===0){const T=document.createElement("div");T.textContent=m?b.noPlayersConnected:b.roomListPending,T.style.padding="12px",T.style.borderRadius=S.radius.control,T.style.background=R.panelMuted,T.style.border=S.border.subtle,T.style.color=R.muted,T.style.fontSize="13px",T.style.lineHeight="1.4",me.appendChild(T);return}for(const T of W){const K=document.createElement("div");K.style.display="grid",K.style.gridTemplateColumns="minmax(0, 1fr) auto",K.style.gap="10px",K.style.alignItems="center",K.style.padding="10px 12px",K.style.borderRadius=S.radius.control,K.style.background=R.panelMuted,K.style.border=S.border.subtle;const Q=document.createElement("div");Q.style.display="grid",Q.style.gap="4px",K.appendChild(Q);const oe=document.createElement("div");oe.textContent=T.name,oe.style.fontSize="16px",oe.style.fontWeight="700",oe.style.lineHeight="1.2",Q.appendChild(oe);const X=document.createElement("div");X.textContent=`${T.connected?"online":T.presence} | ${T.isReady?b.ready:b.notReady}`,X.style.fontSize="12px",X.style.color=R.muted,Q.appendChild(X);const V=document.createElement("button");V.type="button",V.textContent=b.kick,V.title=b.kickPlayer(T.name),V.style.padding="10px 12px",V.style.borderRadius="12px",V.style.border=S.border.subtle,V.style.background=kt.color.dangerSoft,V.style.color=R.danger,V.style.fontFamily=R.bodyFont,V.style.fontSize="13px",V.style.fontWeight="700",V.style.cursor=B?"pointer":"not-allowed",V.style.minWidth="96px",V.style.minHeight="40px",V.disabled=!B,V.style.opacity=B?"1":"0.52",K.appendChild(V),V.addEventListener("click",()=>{B&&t.kickPlayer(T.id)}),me.appendChild(K)}}function ie(){var W;const b=F(Pe());_t(b.hostControlsTitle),d.textContent=b.hostControlsTitle,y.textContent=b.hostControlsSubtitle,v.textContent=b.close,A.textContent=b.fpsLabel,ce.textContent=b.languageLabel,ee.textContent=b.themeLabel,N.textContent=b.musicVolumeLabel,L.setAttribute("aria-label",b.musicVolumeLabel),_.textContent=b.soundEffectsVolumeLabel,q.setAttribute("aria-label",b.soundEffectsVolumeLabel);for(const[Z,B]of nt){const T=(((W=r.room)==null?void 0:W.theme)??"light")===Z;B.textContent=Z==="dark"?b.themeDark:b.themeLight,B.style.background=T?R.accent:R.panelMuted,B.style.borderColor=T?R.accentStrong:R.line,B.style.color=T?R.onAccent:R.text}se.textContent=b.players,Jt(b),Qt(),Yt();for(const[Z,B]of H){const T=Z===a;B.style.background=T?R.accent:R.panelMuted,B.style.borderColor=T?R.accentStrong:R.line,B.style.boxShadow=T?S.focusRing:"none",B.style.color=T?R.onAccent:R.text}const m=Pe();for(const[Z,B]of ot){const T=Z===m;B.style.background=T?R.accent:R.panelMuted,B.style.borderColor=T?R.accentStrong:R.line,B.style.boxShadow=T?S.focusRing:"none",B.style.color=T?R.onAccent:R.text}}c.addEventListener("click",()=>{o=!o,Me(ke,o),ie()});const at=()=>{o=!o,Me(ke,o),ie()};window.addEventListener(Ke,at),v.addEventListener("click",()=>{o=!1,Me(ke,o),ie()}),document.body.appendChild(l),Xe(e,a);const Zt=t.subscribe(b=>{r=b,!n&&ie()});return ie(),()=>{n=!0,Zt(),window.removeEventListener(Ke,at),l.remove()}}function jo(){return window.location.origin}function Ho(e=null){lo();const t=jo(),n=new ko(t,e),o=Kt(),a=Mo(o),r=new ae.Game({type:ae.CANVAS,parent:"app",width:1280,height:720,backgroundColor:R.background,fps:a,scale:{mode:ae.Scale.RESIZE,autoCenter:ae.Scale.CENTER_BOTH,autoRound:!0},scene:[hn,...cn]});return Xe(r,o),r.registry.set("hostClient",n),r.registry.set(un,kt),n.subscribe(()=>{n.consumeThemeChange()&&(r.scene.getScenes(!0).forEach(l=>l.scene.restart()),r.canvas.style.background=R.background)}),yo(r,n),Zn(n),Co(n),Sn(r,n),$o(r,n),Lo(n),Eo(n),no(n),oo(),ao(n),fo(n),n.connect(),r}function Go(){return Object.entries(gn(fn)).map(([e,t])=>`${e}:${t}`).join(";")}const we={de:{title:"Open Party Lab – Raum starten",kicker:"DEIN BILDSCHIRM. EURE HANDYS. EIN RAUM.",heading:"Die Party beginnt",headingAccent:"mit deinem Raum.",intro:"Erstelle einen neuen Spielraum auf diesem Bildschirm oder tritt mit deinem Handy einem bestehenden Raum bei.",create:"Neuen Raum erstellen",createHint:"Dieser Bildschirm wird zum Host",or:"oder",join:"Bestehendem Raum beitreten",roomCode:"RAUMCODE",joinButton:"Beitreten",joinHint:"Du öffnest den Handy-Controller für diesen Raum.",ready:"Bereit.",creating:"Raum wird erstellt …",unavailable:"Der Server ist gerade nicht erreichbar. Bitte versuche es erneut.",invalidCode:"Bitte gib den vierstelligen Raumcode ein.",closedInactive:"Der vorherige Raum wurde nach zehn Minuten ohne Aktivität geschlossen.",closedExpired:"Der vorherige Raum wurde nach einer Stunde automatisch geschlossen.",closedCapacity:"Der vorherige Raum hatte keine aktiven Spieler und wurde geschlossen, um Platz für einen neuen Raum zu schaffen.",languageLabel:"Sprache"},en:{title:"PartyBox Aréna – Szoba indítása",kicker:"EGY KÉPERNYŐ. A TELEFONOTOK. EGY SZOBA.",heading:"A buli itt indul",headingAccent:"a saját szobádban.",intro:"Hozz létre egy új játékszobát ezen a képernyőn, vagy csatlakozz a telefonoddal egy meglévő szobához.",create:"Új szoba létrehozása",createHint:"Ez a képernyő lesz a TV / Host",or:"vagy",join:"Csatlakozás meglévő szobához",roomCode:"SZOBAKÓD",joinButton:"Belépés",joinHint:"Megnyitja a telefonos kontrollert ehhez a szobához.",ready:"Készen áll.",creating:"Szoba létrehozása …",unavailable:"A szerver jelenleg nem elérhető. Próbáld újra.",invalidCode:"Add meg a 4 karakteres szobakódot!",closedInactive:"Az előző szoba bezárult 10 perc inaktivitás után.",closedExpired:"Az előző szoba 1 óra után automatikusan bezárult.",closedCapacity:"Az előző szoba aktív játékosok hiányában bezárult.",languageLabel:"Nyelv"},es:{title:"Open Party Lab – Crear una sala",kicker:"UNA PANTALLA. SUS CELULARES. UNA SALA.",heading:"La fiesta empieza",headingAccent:"en tu sala.",intro:"Crea una sala de juego en esta pantalla o únete a una sala desde tu celular.",create:"Crear una sala",createHint:"Esta pantalla será la del anfitrión",or:"o",join:"Unirse a una sala",roomCode:"CÓDIGO DE SALA",joinButton:"Unirse",joinHint:"Se abrirá el control para esta sala.",ready:"Listo.",creating:"Creando sala…",unavailable:"El servidor no está disponible. Vuelve a intentarlo.",invalidCode:"Ingresa el código de sala de cuatro caracteres.",closedInactive:"La sala anterior se cerró tras diez minutos de inactividad.",closedExpired:"La sala anterior se cerró automáticamente al cabo de una hora.",closedCapacity:"La sala anterior se cerró para dar espacio a una nueva porque no tenía jugadores activos.",languageLabel:"Idioma"},fr:{title:"Open Party Lab – Ouvrir une salle",kicker:"UN ÉCRAN. VOS TÉLÉPHONES. UNE SALLE.",heading:"La fête commence",headingAccent:"dans votre salle.",intro:"Créez une salle de jeu sur cet écran ou rejoignez une salle avec votre téléphone.",create:"Créer une salle",createHint:"Cet écran sera celui de l’hôte",or:"ou",join:"Rejoindre une salle",roomCode:"CODE DE LA SALLE",joinButton:"Rejoindre",joinHint:"La manette de cette salle s’ouvrira sur votre téléphone.",ready:"Prêt.",creating:"Création de la salle…",unavailable:"Le serveur est indisponible. Réessayez.",invalidCode:"Saisissez le code de la salle à quatre caractères.",closedInactive:"La salle précédente a été fermée après dix minutes d’inactivité.",closedExpired:"La salle précédente a été fermée automatiquement au bout d’une heure.",closedCapacity:"La salle précédente a été fermée pour libérer une place car elle ne comptait aucun joueur actif.",languageLabel:"Langue"},"pt-BR":{title:"Open Party Lab – Criar uma sala",kicker:"UMA TELA. SEUS CELULARES. UMA SALA.",heading:"A festa começa",headingAccent:"na sua sala.",intro:"Crie uma sala de jogo nesta tela ou entre em uma sala pelo celular.",create:"Criar uma sala",createHint:"Esta será a tela do anfitrião",or:"ou",join:"Entrar em uma sala",roomCode:"CÓDIGO DA SALA",joinButton:"Entrar",joinHint:"O controle desta sala será aberto no celular.",ready:"Pronto.",creating:"Criando sala…",unavailable:"O servidor está indisponível. Tente novamente.",invalidCode:"Digite o código de quatro caracteres da sala.",closedInactive:"A sala anterior fechou após dez minutos de inatividade.",closedExpired:"A sala anterior fechou automaticamente após uma hora.",closedCapacity:"A sala anterior foi fechada para abrir espaço porque não tinha jogadores ativos.",languageLabel:"Idioma"}};function gt(e){return e.trim().toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,4)}function ft(e,t){return`/opl/controller/#join?${new URLSearchParams({room:e,lang:t})}`}function Io(){var v,x;let e=Tt();const t="#join?";if(window.location.hash.startsWith(t)){const h=new URLSearchParams(window.location.hash.slice(t.length)),w=((v=h.get("room"))==null?void 0:v.trim())??"";if(/^[A-Za-z0-9]{4}$/.test(w)){window.location.replace(ft(w.toUpperCase(),$e(h.get("lang"),e)));return}}const n=new URLSearchParams(window.location.search).get("closed"),o=((x=new URLSearchParams(window.location.search).get("game"))==null?void 0:x.trim())||"";document.title=we[e].title,document.body.classList.add("hosted-landing-page");const a=document.querySelector("#app");if(!a)return;a.innerHTML=`
    <main class="hosted-landing">
      <section class="hosted-hero" aria-labelledby="landing-title">
        <div class="hosted-topbar"><div class="hosted-brand"><span aria-hidden="true">PB</span> PARTYBOX ARÉNA</div><div style="display:flex;align-items:center;gap:8px;"><a href="/" class="hosted-language" style="text-decoration:none;">← Főmenü</a><select class="hosted-language">${vt.map(h=>`<option value="${h}" lang="${h}">${xt[h]}</option>`).join("")}</select></div></div>
        <p class="hosted-kicker" data-text="kicker">DEIN BILDSCHIRM. EURE HANDYS. EIN RAUM.</p>
        <h1 id="landing-title"><span data-text="heading">Die Party beginnt</span><br><em data-text="headingAccent">mit deinem Raum.</em></h1>
        <p class="hosted-intro" data-text="intro">Erstelle einen neuen Spielraum auf diesem Bildschirm oder tritt mit deinem Handy einem bestehenden Raum bei.</p>
        <div class="hosted-actions">
          <button class="hosted-create" type="button">
            <span data-text="create">Neuen Raum erstellen</span>
            <small data-text="createHint">Dieser Bildschirm wird zum Host</small>
          </button>
          <span class="hosted-or" data-text="or">oder</span>
          <form class="hosted-join">
            <label for="hosted-room-code" data-text="join">Bestehendem Raum beitreten</label>
            <div>
              <input id="hosted-room-code" name="room" inputmode="text" autocomplete="off" maxlength="4" placeholder="RAUMCODE" aria-describedby="hosted-status" />
              <button type="submit" data-text="joinButton">Beitreten</button>
            </div>
            <small data-text="joinHint">Du öffnest den Handy-Controller für diesen Raum.</small>
          </form>
        </div>
        <p id="hosted-status" class="hosted-status" role="status" data-text="ready">Bereit.</p>
      </section>
      <aside class="hosted-art" aria-hidden="true">
        <div class="hosted-orbit orbit-one"></div><div class="hosted-orbit orbit-two"></div>
        <div class="hosted-code-card"><small data-text="roomCode">RAUMCODE</small><strong>PLAY</strong><span>● ● ●</span></div>
      </aside>
    </main>
  `;const r=document.createElement("style");r.textContent=`
    :root{${Go()};font-family:var(--font-body);color:var(--ink);background:var(--paper)}
    .hosted-landing-page,.hosted-landing-page #app{overflow:auto;min-height:100%;height:auto;background:var(--paper)}
    .hosted-landing{box-sizing:border-box;position:relative;min-height:100vh;display:grid;grid-template-columns:minmax(0,1.08fr) minmax(320px,.92fr);align-items:center;gap:clamp(30px,5vw,76px);padding:clamp(28px,5vw,68px);overflow:hidden;background:radial-gradient(circle at 82% 18%,var(--accent-soft),transparent 42%),radial-gradient(circle at 10% 90%,var(--sage-soft),transparent 38%),var(--paper)}
    .hosted-landing:before{content:"";position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:72px 72px;opacity:.5;mask-image:linear-gradient(to right,#000,transparent 85%)}
    .hosted-hero{position:relative;z-index:2;max-width:760px}
    .hosted-topbar{display:flex;align-items:center;justify-content:space-between;gap:20px}
    .hosted-brand{display:flex;align-items:center;gap:12px;font-weight:700;letter-spacing:.02em}
    .hosted-brand span{display:grid;place-items:center;width:42px;height:42px;border:1px solid var(--accent);border-radius:var(--radius-md);color:var(--accent);font-size:12px;letter-spacing:.08em}
    .hosted-language{padding:9px 14px;border:1px solid var(--line);border-radius:999px;background:var(--surface);color:var(--muted);font-size:12px;font-weight:700;letter-spacing:.08em;cursor:pointer}
    .hosted-language:hover{border-color:var(--accent);color:var(--accent)}
    .hosted-kicker{margin:clamp(30px,5vh,56px) 0 16px;color:var(--accent);font-size:12px;font-weight:800;letter-spacing:.22em}
    .hosted-hero h1{margin:0;font-family:var(--font-display);font-weight:500;font-size:clamp(45px,5.2vw,76px);line-height:.96;letter-spacing:-.03em}
    .hosted-hero h1 em{color:var(--accent);font-style:normal}
    .hosted-intro{max-width:670px;margin:22px 0 28px;color:var(--muted);font-size:clamp(16px,1.35vw,19px);line-height:1.55}
    .hosted-actions{display:flex;align-items:stretch;gap:18px}
    .hosted-create,.hosted-join{box-sizing:border-box;border-radius:var(--radius-lg)}
    .hosted-create{min-width:250px;padding:20px 24px;border:1px solid var(--accent);background:var(--accent);color:var(--on-accent);text-align:left;cursor:pointer;box-shadow:var(--shadow-card);transition:transform .2s,box-shadow .2s,background .2s}
    .hosted-create:hover{transform:translateY(-2px);background:var(--accent-strong);box-shadow:var(--shadow-panel)}
    .hosted-create span,.hosted-join label{display:block;font-size:16px;font-weight:700}
    .hosted-create small,.hosted-join small{display:block;margin-top:5px;opacity:.78}
    .hosted-or{align-self:center;color:var(--muted);font-size:12px;text-transform:uppercase;letter-spacing:.08em}
    .hosted-join{min-width:310px;padding:17px 18px;border:1px solid var(--line);background:var(--surface);box-shadow:var(--shadow-card)}
    .hosted-join label{margin-bottom:10px}
    .hosted-join div{display:flex;gap:8px}
    .hosted-join input{min-width:0;flex:1;padding:12px 13px;border:1px solid var(--line);border-radius:var(--radius-md);background:var(--paper);color:var(--ink);font-family:var(--font-mono);font-weight:700;letter-spacing:.16em;text-transform:uppercase;outline:none}
    .hosted-join input:focus{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-soft)}
    .hosted-join button{padding:0 18px;border:1px solid var(--sage);border-radius:var(--radius-md);background:var(--sage);color:var(--on-accent);font-weight:700;cursor:pointer}
    .hosted-join button:hover{background:var(--sage-strong);border-color:var(--sage-strong)}
    .hosted-status{min-height:20px;margin:18px 0 0;color:var(--muted);font-size:13px}
    .hosted-status[data-error="true"]{color:var(--danger)}
    .hosted-art{position:relative;z-index:1;min-height:540px;display:grid;place-items:center}
    .hosted-orbit{position:absolute;border:1px solid var(--line-strong);border-radius:50%;animation:hosted-spin 22s linear infinite}
    .orbit-one{width:520px;height:520px}
    .orbit-two{width:350px;height:350px;border-color:var(--sage);animation-direction:reverse;animation-duration:16s}
    .hosted-orbit:after{content:"";position:absolute;top:8%;left:14%;width:14px;height:14px;border-radius:50%;background:var(--accent)}
    .orbit-two:after{top:auto;left:auto;right:5%;bottom:22%;background:var(--sage)}
    .hosted-code-card{position:relative;width:min(72%,360px);aspect-ratio:1.15;display:flex;flex-direction:column;align-items:center;justify-content:center;border:1px solid var(--line);border-radius:36px;background:var(--surface);box-shadow:var(--shadow-modal);transform:rotate(-3deg)}
    .hosted-code-card small{color:var(--muted);font-weight:700;letter-spacing:.18em}
    .hosted-code-card strong{margin:13px 0;font-family:var(--font-display);font-weight:500;font-size:clamp(58px,7vw,94px);letter-spacing:.08em}
    .hosted-code-card span{color:var(--accent);letter-spacing:.6em}
    @keyframes hosted-spin{to{transform:rotate(360deg)}}
    @media(prefers-reduced-motion:reduce){.hosted-orbit{animation:none}}
    @media(max-width:900px){.hosted-landing{grid-template-columns:1fr;padding:28px 20px 48px}.hosted-art{display:none}.hosted-kicker{margin-top:48px}.hosted-actions{flex-direction:column}.hosted-or{display:none}.hosted-create,.hosted-join{width:100%;min-width:0}.hosted-hero h1{font-size:clamp(44px,14vw,74px)}}
  `,document.head.appendChild(r);const l=a.querySelector(".hosted-create"),p=a.querySelector(".hosted-join"),c=a.querySelector("#hosted-room-code"),s=a.querySelector("#hosted-status"),g=a.querySelector(".hosted-language");let i=null;const d=()=>{const h=we[e];document.documentElement.lang=e,document.title=h.title;for(const w of a.querySelectorAll("[data-text]")){const u=w.dataset.text;w.textContent=h[u]}c&&(c.placeholder=h.roomCode),g&&(g.value=e,g.ariaLabel=h.languageLabel),n==="inactive"&&y(h.closedInactive),n==="expired"&&y(h.closedExpired),n==="capacity"&&y(h.closedCapacity)},y=(h,w=!1)=>{s&&(s.textContent=h,s.dataset.error=String(w))};c==null||c.addEventListener("input",()=>{c.value=gt(c.value)}),g==null||g.addEventListener("change",()=>{e=$e(g.value,e),Ce(e),d()}),l==null||l.addEventListener("click",()=>{l.disabled=!0,y(we[e].creating),i=wt(window.location.origin,{path:"/opl/socket.io",timeout:8e3}),i.on("connect_error",()=>{l.disabled=!1,y(we[e].unavailable,!0),i==null||i.disconnect()}),i.emit("room:create",{hostName:"Hosted Screen",language:e},h=>{if(!h.ok){l.disabled=!1,y(h.error,!0),i==null||i.disconnect();return}const w=o?`&game=${encodeURIComponent(o)}`:"";window.location.assign(`/opl/host?room=${encodeURIComponent(h.data.room.code)}${w}`)})}),o&&l&&l.click(),p==null||p.addEventListener("submit",h=>{h.preventDefault();const w=gt((c==null?void 0:c.value)??"");if(w.length!==4){y(we[e].invalidCode,!0),c==null||c.focus();return}window.location.assign(ft(w,e))}),d()}const Bo=window.location.pathname==="/host"||window.location.pathname.startsWith("/host/")||window.location.pathname==="/opl/host"||window.location.pathname.startsWith("/opl/host/");var bt;if(!Bo)Io();else{const e=((bt=new URLSearchParams(window.location.search).get("room"))==null?void 0:bt.trim().toUpperCase())||null;e?Ho(e):window.location.replace("/opl/")}
