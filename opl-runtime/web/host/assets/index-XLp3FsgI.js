var Xt=Object.defineProperty;var en=(e,t,n)=>t in e?Xt(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n;var B=(e,t,n)=>en(e,typeof t!="symbol"?t+"":t,n);import{P as pe}from"./phaser-DDdw4c5O.js";import{P as tn,c as vt,n as xt,e as nn,i as on,r as an,a as rn,b as ln,S as sn,s as dn,d as cn,l as un,f as pn,H as mn}from"./game-external-vJjuO0LP.js";import{r as $e,e as Pe,l as Ge,n as rt,a as hn,t as Re,b as lt,h as T,c as gn,p as kt,B as fn}from"./host-scenes-CYODvYJt.js";import{Q as tt}from"./qrcode-CBrEXLyF.js";import{l as bn}from"./socket-io-8ErS_U3B.js";import"./vendor-EBFWUnNj.js";(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))o(a);new MutationObserver(a=>{for(const r of a)if(r.type==="childList")for(const l of r.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&o(l)}).observe(document,{childList:!0,subtree:!0});function n(a){const r={};return a.integrity&&(r.integrity=a.integrity),a.referrerPolicy&&(r.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?r.credentials="include":a.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function o(a){if(a.ep)return;a.ep=!0;const r=n(a);fetch(a.href,r)}})();const Ke="hostPerfTelemetry";function De(e){return e.registry.get(Ke)??new Map}class yn{constructor(t,n,o=n){B(this,"tracker");this.game=t,this.sceneKey=n,this.tracker=new tn({sourceKind:"host",ownerKey:n,sourceId:o,publishEveryMs:120,onPublish:a=>{const r=vt(a);if(!r)return;const l=new Map(De(this.game));l.set(this.sceneKey,r),this.game.registry.set(Ke,l)}})}sample(t){return this.tracker.sample(t)}clear(){this.tracker.clear();const t=new Map(De(this.game));t.delete(this.sceneKey),this.game.registry.set(Ke,t)}}function vn(e){return Array.from(De(e).values())}const xn=["click","dblclick","contextmenu","mousedown","mousemove","mouseup","pointerdown","pointermove","pointerup","pointercancel","touchstart","touchmove","touchend","touchcancel","wheel"],w={zIndex:{join:String(Ge.join),debug:String(Ge.debug),dock:String(Ge.dock),controls:String(Ge.controls)},offset:{edge:"18px",dockBottom:"16px"},surface:{glass:"var(--scrim-surface)",glassStrong:"var(--surface)",glassDeep:"var(--scrim-surface-soft)"},border:{subtle:"1px solid var(--line)"},shadow:{dock:Pe.dock,dockActive:Pe.dockActive,panel:Pe.panel,card:Pe.card},radius:{panel:`${$e.lg}px`,section:`${$e.md}px`,control:`${$e.sm}px`,pill:`${$e.pill}px`},focusRing:"0 0 0 3px var(--accent-strong)"};function ne(e,t){Object.assign(e.style,t)}function Le(e){const t=n=>{n.stopPropagation()};for(const n of xn)e.addEventListener(n,t)}function ze(e="dark"){const t=document.createElement("div");return Le(t),ne(t,{display:"grid",gap:"12px",padding:"16px",background:e==="paper"?w.surface.glassStrong:w.surface.glass,border:w.border.subtle,borderRadius:w.radius.panel,boxShadow:w.shadow.panel,color:"var(--ink)",fontFamily:"var(--font-body)",backdropFilter:e==="paper"?"none":"blur(10px)"}),t}function We(e="dark"){const t=document.createElement("div");return ne(t,{borderRadius:w.radius.section,border:w.border.subtle,background:e==="paper"?"var(--surface-muted)":w.surface.glassDeep}),t}function be(e,t="neutral"){const n=document.createElement("button");n.type="button",n.textContent=e;const o=t==="danger"?{border:"1px solid color-mix(in srgb, var(--danger) 40%, transparent)",background:"var(--danger-soft)",color:"var(--danger)"}:t==="accent"?{border:"1px solid var(--accent)",background:"var(--accent)",color:"var(--on-accent)"}:{border:w.border.subtle,background:"var(--surface)",color:"var(--ink)"};return ne(n,{...o,padding:"8px 14px",borderRadius:w.radius.pill,fontFamily:"var(--font-body)",fontSize:"13px",fontWeight:"600",cursor:"pointer",touchAction:"manipulation",transition:"background 140ms ease, border-color 140ms ease, color 140ms ease"}),n}function wt(e,t){const n=document.createElement("button");n.type="button",ne(n,{position:"relative",overflow:"hidden",isolation:"isolate",border:w.border.subtle,borderRadius:w.radius.pill,width:"52px",height:"52px",padding:"0",background:"var(--surface)",color:"var(--ink)",fontFamily:"var(--font-body)",cursor:"pointer",boxShadow:w.shadow.dock,display:"grid",placeItems:"center",touchAction:"manipulation",transition:"transform 160ms ease, border-color 160ms ease, box-shadow 160ms ease, background 160ms ease, color 160ms ease, opacity 160ms ease",outline:"none"}),n.dataset.borderColor="var(--line)",n.dataset.boxShadow=w.shadow.dock,n.dataset.iconTransform="rotate(0deg)",n.setAttribute("aria-label",e),n.setAttribute("aria-expanded","false"),n.title=e,n.innerHTML=`
    <span data-host-chrome-icon style="display: grid; place-items: center; transition: transform 180ms ease;">
      ${t}
    </span>
  `;const o=a=>{if(n.disabled)return;const r=n.getAttribute("aria-expanded")==="true";n.style.transform=a?"translateY(-2px) scale(1.03)":"translateY(0) scale(1)",n.style.borderColor=a?"color-mix(in srgb, var(--accent) 55%, transparent)":n.dataset.borderColor??"var(--line)",n.style.boxShadow=a?`${Pe.panel}, ${w.focusRing}`:n.dataset.boxShadow??w.shadow.dock;const l=n.querySelector("[data-host-chrome-icon]");l&&(l.style.transform=a?r?"rotate(58deg)":"rotate(18deg)":n.dataset.iconTransform??"rotate(0deg)")};return n.addEventListener("pointerenter",()=>o(!0)),n.addEventListener("pointerleave",()=>o(!1)),n.addEventListener("focus",()=>o(!0)),n.addEventListener("blur",()=>o(!1)),n}function St(e,t){const n=t.active===!0,o=t.disabled===!0,a=n?"var(--accent-strong)":"var(--line)",r=n?w.shadow.dockActive:w.shadow.dock,l=n?"rotate(45deg)":"rotate(0deg)",u=e.querySelector("[data-host-chrome-icon]");e.dataset.borderColor=a,e.dataset.boxShadow=r,e.dataset.iconTransform=l,e.disabled=o,e.style.background=n?"var(--accent)":"var(--surface)",e.style.borderColor=a,e.style.boxShadow=r,e.style.color=n?"var(--on-accent)":"var(--ink)",e.style.cursor=o?"default":"pointer",e.style.opacity=o?"0.45":"1",e.style.transform="translateY(0) scale(1)",e.setAttribute("aria-expanded",n?"true":"false"),t.label&&(e.title=t.label,e.setAttribute("aria-label",t.label)),u&&(u.style.transform=l)}const Ct="open-party-lab.host-debug-overlay";function Lt(){return typeof window<"u"&&typeof window.localStorage<"u"}function kn(){return typeof window>"u"?!1:new URLSearchParams(window.location.search).get("debug")==="1"?!0:Lt()?window.localStorage.getItem(Ct)==="1":!1}function wn(e){Lt()&&window.localStorage.setItem(Ct,e?"1":"0")}function Sn(e){return e.renderer instanceof pe.Renderer.Canvas.CanvasRenderer?"Canvas":e.renderer instanceof pe.Renderer.WebGL.WebGLRenderer?"WebGL":"Unbekannt"}function st(e,t,n){const o=vn(e),a=(n?o.find(l=>l.ownerKey===n):null)??null;return a!=null&&a.tags.mapId?a:o.filter(l=>l.tags.gameId===t).sort((l,u)=>u.updatedAtMs-l.updatedAtMs)[0]??a??null}function Cn(e,t){let n=kn(),o=!1,a=0,r=!1,l=!1,u=0,h=0,m="Bereit",k=[],c=0;const i=[],b=document.createElement("aside");Le(b),ne(b,{position:"fixed",left:w.offset.edge,bottom:w.offset.edge,zIndex:w.zIndex.debug,maxWidth:"min(340px, calc(100vw - 24px))",pointerEvents:"none",display:n?"block":"none"});const y=ze("dark");y.style.gap="8px",y.style.padding="12px 14px",y.style.boxShadow=w.shadow.card,y.style.color="var(--ink)",y.style.fontFamily="var(--font-mono)",y.style.pointerEvents="auto",b.appendChild(y);const v=document.createElement("strong");v.textContent="Debug",v.style.fontSize="13px",v.style.letterSpacing="0.08em",y.appendChild(v);const g=document.createElement("div");g.style.display="flex",g.style.gap="8px",g.style.flexWrap="wrap",y.appendChild(g);const L=document.createElement("button");L.type="button",L.style.padding="6px 10px",L.style.borderRadius="10px",L.style.border=w.border.subtle,L.style.background="var(--danger-soft)",L.style.color="var(--danger)",L.style.font="inherit",L.style.cursor="pointer",g.appendChild(L);const S=document.createElement("button");S.type="button",S.style.padding="6px 10px",S.style.borderRadius="10px",S.style.border=w.border.subtle,S.style.background="var(--accent-soft)",S.style.color="var(--accent-strong)",S.style.font="inherit",S.style.cursor="pointer",g.appendChild(S);const E=document.createElement("div");E.style.fontSize="11px",E.style.lineHeight="1.35",E.style.color="var(--accent-strong)",y.appendChild(E);const C=document.createElement("pre");C.style.margin="0",C.style.whiteSpace="pre-wrap",C.style.fontSize="16px",C.style.fontWeight="700",C.style.lineHeight="1.45",C.style.color="var(--ink-soft)",y.appendChild(C),document.body.appendChild(b);function G(s){for(;i.length>0&&s-i[0]>1e3;)i.shift();if(i.length<2)return i.length===1&&s-i[0]<=250?c:0;const d=i[0]??s,x=i[i.length-1]??s,R=Math.max(1,x-d);return(i.length-1)*1e3/R}function I(){const s=performance.now();i.push(s),c=G(s)}e.events.on(pe.Core.Events.POST_STEP,I);function V(){b.style.display=n?"block":"none"}function O(){return n||r||l}function _(){if(L.textContent=r?"Stop":"Record",L.disabled=l,S.textContent=l?"Speichern...":"Log sichern",S.disabled=l||k.length===0,L.style.opacity=l?"0.55":"1",S.style.opacity=S.disabled?"0.55":"1",r){const s=Math.max(0,performance.now()-u);E.textContent=`Aufnahme laeuft | ${k.length} Samples | ${(s/1e3).toFixed(1)} s`;return}E.textContent=m}async function Q(){var A,M,F,H;if(l||k.length===0)return;l=!0,m="Speichere Log...",_();const s=t.getState(),d=e.scene.getScenes(!0)[0],x=st(e,((A=s.room)==null?void 0:A.selectedGameId)??null,(d==null?void 0:d.scene.key)??null),R=Date.now(),z={capturedAt:new Date(R).toISOString(),capturedAtMs:R,sourceKind:"host",source:"host-debug-overlay",roomCode:((M=s.room)==null?void 0:M.code)??null,gameId:((F=s.room)==null?void 0:F.selectedGameId)??null,sceneKey:(x==null?void 0:x.ownerKey)??(d==null?void 0:d.scene.key)??null,mapId:typeof(x==null?void 0:x.tags.mapId)=="string"?x.tags.mapId:null,renderer:Sn(e),userAgent:navigator.userAgent,meta:{currentSceneKey:(d==null?void 0:d.scene.key)??null,viewportWidth:window.innerWidth,viewportHeight:window.innerHeight,devicePixelRatio:window.devicePixelRatio},sampleCount:k.length,durationMs:k.length>0?((H=k[k.length-1])==null?void 0:H.elapsedMs)??0:0,samples:k},j=await t.savePerfLog(z);l=!1,j.ok?(m=`Gespeichert: ${j.file??"Temp/perf-logs"}`,k=[],r=!1,u=0,h=0):m=`Fehler: ${j.error??"Log konnte nicht gespeichert werden."}`,_(),N()}function N(){var j,A,M;if(!O()||(c=G(performance.now()),C.textContent=`FPS ${c.toFixed(1)}`,!r))return;const s=t.getState(),d=e.scene.getScenes(!0)[0],x=s.game,R=st(e,((j=s.room)==null?void 0:j.selectedGameId)??null,(d==null?void 0:d.scene.key)??null),z=performance.now();z-h>=200&&(k.push({capturedAtMs:Date.now(),elapsedMs:z-u,fps:c,frameTimeMs:e.loop.delta,phase:(x==null?void 0:x.phase)??null,perfMetrics:vt(R),info:{sceneKey:(d==null?void 0:d.scene.key)??null,roomCode:((A=s.room)==null?void 0:A.code)??null,gameId:((M=s.room)==null?void 0:M.selectedGameId)??null}}),h=z,_())}function J(){if(o)return;const s=performance.now();O()&&s-a>=200&&(N(),a=s),window.requestAnimationFrame(J)}function Y(s){if(s.repeat||s.key.toLowerCase()!=="d")return;const d=s.target,x=d==null?void 0:d.tagName;x==="INPUT"||x==="TEXTAREA"||x==="SELECT"||(d==null?void 0:d.isContentEditable)===!0||(n=!n,wn(n),V(),N())}return L.addEventListener("click",()=>{if(!l){if(r){r=!1,m=`${k.length} Samples bereit.`,_();return}k=[],r=!0,u=performance.now(),h=0,m="Aufnahme gestartet.",_(),N()}}),S.addEventListener("click",()=>{Q()}),window.addEventListener("keydown",Y),V(),_(),O()&&N(),window.requestAnimationFrame(J),()=>{o=!0,e.events.off(pe.Core.Events.POST_STEP,I),window.removeEventListener("keydown",Y),b.remove()}}const Ln=5*6e4;function Et(e){var t;return((t=e==null?void 0:e.currentRound)==null?void 0:t.phase)??(e==null?void 0:e.lifecycle)??null}function Se(e){return!!(e!=null&&e.currentRound&&e.currentRound.phase!=="finished")}function Tt(e){return!Se(e)}const En={es:{showRules:"Ver reglas",shuffleTeams:"Mezclar equipos",reconnectingToRoom:"Se perdió la conexión. Reconectando con la sala…",connectionFailed:"No se pudo conectar con el servidor",tryAgainOffline:"Sin conexión. Vuelve a intentarlo.",tryAgainTimeout:"Sin respuesta. Vuelve a intentarlo.",shellKicker:"Elige un juego",shellTitle:"¿A qué jugamos?",shellSetupKicker:"Ajustes",shellStartRound:"Iniciar ronda",shellRoundRunning:"Ronda en curso",shellBackToCatalog:"Volver a los juegos",shellRosterEmpty:"Aún no hay nadie. Escanea el código para unirte.",roomExpiryTitle:"La sala cerrará pronto",roomExpiryExtend:"Ampliar 1 hora",roomExpiryExtending:"Ampliando…",roomExpiryExtended:"Se amplió la sala una hora.",roundPausedTitle:"Ronda en pausa",roundPausedByScreen:"El menú del anfitrión está abierto.",roundPausedHint:"La ronda se reanuda al cerrar el menú.",hostControlRequestTitle:"¿Ceder el control?",hostControlRequestHint:"La selección de juegos, el inicio de rondas y la gestión de jugadores pasan al celular.",hostControlAllow:"Permitir",hostControlDeny:"Rechazar",hostControlDelegatedTitle:"Control desde el celular",hostControlReclaim:"Recuperar el control",languageLabel:"Idioma",themeLabel:"Tema",themeLight:"Claro",themeDark:"Oscuro",phoneController:"Control desde el celular",showPhoneController:"Mostrar el control para celular",hide:"Ocultar",fullscreen:"Pantalla completa",exitFullscreen:"Salir de pantalla completa",fpsLabel:"FPS",musicVolumeLabel:"Música",soundEffectsVolumeLabel:"Efectos de sonido",hostControlsTitle:"Controles del anfitrión",hostControlsSubtitle:"Audio, video, idioma, jugadores",close:"Cerrar",noGame:"Sin juego",connected:"Conectado",waitingForRoom:"Esperando una sala",offline:"Sin conexión",connectionMissing:"Sin conexión",players:"Jugadores",selected:"Seleccionado",lobby:"Sala de espera",connectedShort:"conectado",noPlayersJoined:"Aún no se ha unido nadie.",noPlayersConnected:"Aún no hay jugadores conectados.",roomListPending:"La lista aparecerá cuando haya una sala.",moderationAllowed:"Puedes retirar jugadores antes o entre rondas.",moderationLocked:"No se puede retirar a un jugador durante una ronda.",ready:"listo",waiting:"en espera",reconnecting:"reconectando",notReady:"no está listo",kick:"Retirar",roomCode:"CÓDIGO DE SALA",join:"Unirse",lobbyTitle:"Sala de espera",lobbyPlayersTitle:"Jugadores en la sala",quickStartTitle:"Inicio rápido",gameSelectionFallback:"Selección de juegos",gameSelectRoundActiveSubtitle:"La lista de juegos está abierta. Puedes elegir e iniciar otro juego al terminar la ronda.",gameSelectAutoReadySubtitle:"Elige un juego con el mouse o una tecla numérica. La ronda empieza cuando todos estén listos.",gameSelectClassicSubtitle:"Elige un juego con el mouse o una tecla numérica. Pulsa la barra espaciadora para iniciar la ronda.",playerStatusTitle:"Estado de los jugadores",noActiveGameTitle:"No hay un juego activo",noActiveGameSelectLine:"Elige una tarjeta de juego.",noActiveGameRoundActiveLine:"Cuando termine la ronda, podrás elegir otro juego aquí.",noActiveGameStartLine:"Según el juego, la ronda empieza cuando todos estén listos o al pulsar la barra espaciadora.",activeRoundLockedLine:"Podrás elegir otro juego cuando termine la ronda.",setupChoicePendingLine:"Todos deben hacer su selección primero.",autoReadyLine:"Todos deben indicar en su celular que están listos.",spaceStartLine:"Pulsa la barra espaciadora para empezar cuando haya suficientes jugadores.",setupControlsLine:"Puedes configurar las opciones de este juego aquí.",afterRoundSwitchLine:"Al terminar la ronda, podrás cambiar de juego.",autoStartsWhenReadyLine:"La ronda empieza automáticamente cuando todos estén listos.",readyVisibleLine:"Aquí puedes ver quién está listo y el estado de la ronda.",setupFollowsTitle:"Siguiente paso: ajustes",readyToStartTitle:"Todo listo para empezar",backToMenu:"Volver al menú",backToMenuShort:"Menú",gameLobbySubtitle:"Configuren la ronda y empiecen juntos.",gameLobbySetupTitle:"Ajustes de la ronda",characterSelecting:"Eligiendo personaje",errorLabel:"Error",roomPrefix:"Sala",hostCreatingRoom:"Creando sala…",hostConnecting:"Conectando con el servidor…",scanQr:"Escanea el código QR o abre el enlace en tu celular",hostPageHint:"Abre el enlace del control o escanea el código QR con el celular.",serverOnline:"Servidor conectado",serverOffline:"Servidor desconectado",readyNextTitle:"Listos para la siguiente ronda",shellNeedsPlayers:e=>`Faltan ${e} jugadores.`,shellReadyCount:(e,t)=>`${e} de ${t} listos`,roomExpiryBody:e=>`La sala cerrará en unos ${e} minutos.`,roomExpiryCountdown:e=>`La sala cerrará en ${e}.`,roundPausedByPlayer:e=>`${e} abrió el menú del anfitrión.`,hostControlRequestBody:e=>`${e} quiere tomar el control.`,hostControlDelegatedBody:e=>`${e} tiene el control.`,playerRange:(e,t)=>`${e}–${t} jugadores`,kickPlayer:e=>`Retirar a ${e}`,playersConnected:(e,t)=>`Jugadores conectados: ${e}/${t}`,morePlayers:e=>`+${e} jugadores`,quickStartLines:["Elige un juego con el mouse o una tecla numérica.","La ronda empieza automáticamente o con la barra espaciadora."],lifecycle:e=>({lobby:"Sala de espera",game_selected:"Juego seleccionado",round_intro:"Introducción",countdown:"Cuenta regresiva",playing:"En juego",locked:"Cerrada",result:"Resultado",scoreboard:"Clasificación",finished:"Terminada"})[e]??e},fr:{showRules:"Voir les règles",shuffleTeams:"Mélanger les équipes",reconnectingToRoom:"Connexion perdue. Reconnexion à la salle…",connectionFailed:"Impossible de se connecter au serveur",tryAgainOffline:"Pas de connexion. Réessayez.",tryAgainTimeout:"Pas de réponse. Réessayez.",shellKicker:"Choisissez un jeu",shellTitle:"À quoi joue-t-on ?",shellSetupKicker:"Paramètres",shellStartRound:"Lancer la manche",shellRoundRunning:"Manche en cours",shellBackToCatalog:"Retour aux jeux",shellRosterEmpty:"Il n’y a encore personne. Scannez le code pour rejoindre la salle.",roomExpiryTitle:"La salle va bientôt fermer",roomExpiryExtend:"Prolonger d’une heure",roomExpiryExtending:"Prolongation…",roomExpiryExtended:"La salle a été prolongée d’une heure.",roundPausedTitle:"Manche en pause",roundPausedByScreen:"Le menu de l’hôte est ouvert.",roundPausedHint:"La manche reprendra à la fermeture du menu.",hostControlRequestTitle:"Passer les commandes ?",hostControlRequestHint:"Le choix du jeu, le lancement des manches et la gestion des joueurs passent sur le téléphone.",hostControlAllow:"Autoriser",hostControlDeny:"Refuser",hostControlDelegatedTitle:"Le téléphone a les commandes",hostControlReclaim:"Reprendre les commandes",languageLabel:"Langue",themeLabel:"Thème",themeLight:"Clair",themeDark:"Sombre",phoneController:"Manette sur téléphone",showPhoneController:"Afficher la manette sur téléphone",hide:"Masquer",fullscreen:"Plein écran",exitFullscreen:"Quitter le plein écran",fpsLabel:"IPS",musicVolumeLabel:"Musique",soundEffectsVolumeLabel:"Effets sonores",hostControlsTitle:"Commandes de l’hôte",hostControlsSubtitle:"Son, image, langue, joueurs",close:"Fermer",noGame:"Aucun jeu",connected:"Connecté",waitingForRoom:"En attente d’une salle",offline:"Hors ligne",connectionMissing:"Connexion indisponible",players:"Joueurs",selected:"Sélectionné",lobby:"Salle d’attente",connectedShort:"connecté",noPlayersJoined:"Personne n’a encore rejoint la salle.",noPlayersConnected:"Aucun joueur connecté pour l’instant.",roomListPending:"La liste apparaît dès qu’une salle est ouverte.",moderationAllowed:"Les joueurs peuvent être retirés avant ou entre les manches.",moderationLocked:"Impossible de retirer un joueur pendant une manche.",ready:"prêt",waiting:"en attente",reconnecting:"reconnexion",notReady:"pas prêt",kick:"Retirer",roomCode:"CODE DE LA SALLE",join:"Rejoindre",lobbyTitle:"Salle d’attente",lobbyPlayersTitle:"Joueurs dans la salle",quickStartTitle:"Démarrage rapide",gameSelectionFallback:"Choix du jeu",gameSelectRoundActiveSubtitle:"Le catalogue est ouvert. Attendez la fin de la manche pour choisir et lancer un autre jeu.",gameSelectAutoReadySubtitle:"Choisissez un jeu à la souris ou avec une touche numérique. La manche commence quand tout le monde est prêt.",gameSelectClassicSubtitle:"Choisissez un jeu à la souris ou avec une touche numérique. Appuyez sur Espace pour lancer la manche.",playerStatusTitle:"État des joueurs",noActiveGameTitle:"Aucun jeu en cours",noActiveGameSelectLine:"Choisissez une carte de jeu.",noActiveGameRoundActiveLine:"Vous pourrez choisir un autre jeu ici à la fin de la manche.",noActiveGameStartLine:"Selon le jeu, la manche commence quand tout le monde est prêt ou à l’appui sur Espace.",activeRoundLockedLine:"Vous pourrez choisir un autre jeu à la fin de la manche.",setupChoicePendingLine:"Chaque joueur doit d’abord faire son choix.",autoReadyLine:"Chaque joueur doit se déclarer prêt sur son téléphone.",spaceStartLine:"Appuyez sur Espace pour commencer dès qu’il y a assez de joueurs.",setupControlsLine:"Vous pouvez régler les options du jeu ici.",afterRoundSwitchLine:"Vous pourrez changer de jeu à la fin de la manche.",autoStartsWhenReadyLine:"La manche démarre automatiquement quand tout le monde est prêt.",readyVisibleLine:"Vous pouvez voir ici qui est prêt et où en est la manche.",setupFollowsTitle:"Étape suivante : réglages",readyToStartTitle:"Tout est prêt pour démarrer",backToMenu:"Retour au menu",backToMenuShort:"Menu",gameLobbySubtitle:"Réglez la manche et démarrez ensemble.",gameLobbySetupTitle:"Réglages de la manche",characterSelecting:"Choisit un personnage",errorLabel:"Erreur",roomPrefix:"Salle",hostCreatingRoom:"Création de la salle…",hostConnecting:"Connexion au serveur…",scanQr:"Scannez le code QR ou ouvrez le lien sur votre téléphone",hostPageHint:"Ouvrez le lien de la manette ou scannez le code QR avec votre téléphone.",serverOnline:"Serveur en ligne",serverOffline:"Serveur hors ligne",readyNextTitle:"Prêts pour la prochaine manche",shellNeedsPlayers:e=>`Joueurs manquants : ${e}.`,shellReadyCount:(e,t)=>`${e} prêts sur ${t}`,roomExpiryBody:e=>`La salle fermera dans environ ${e} minutes.`,roomExpiryCountdown:e=>`La salle fermera dans ${e}.`,roundPausedByPlayer:e=>`${e} a ouvert le menu de l’hôte.`,hostControlRequestBody:e=>`${e} souhaite prendre les commandes.`,hostControlDelegatedBody:e=>`${e} a les commandes.`,playerRange:(e,t)=>`${e} à ${t} joueurs`,kickPlayer:e=>`Retirer ${e}`,playersConnected:(e,t)=>`Joueurs connectés : ${e}/${t}`,morePlayers:e=>`+${e} joueurs`,quickStartLines:["Choisissez un jeu à la souris ou avec une touche numérique.","La manche commence automatiquement ou avec Espace."],lifecycle:e=>({lobby:"Salle d’attente",game_selected:"Jeu choisi",round_intro:"Présentation",countdown:"Compte à rebours",playing:"En jeu",locked:"Verrouillée",result:"Résultat",scoreboard:"Classement",finished:"Terminée"})[e]??e},"pt-BR":{showRules:"Ver regras",shuffleTeams:"Embaralhar equipes",reconnectingToRoom:"Conexão perdida. Reconectando à sala…",connectionFailed:"Não foi possível conectar ao servidor",tryAgainOffline:"Sem conexão. Tente novamente.",tryAgainTimeout:"Sem resposta. Tente novamente.",shellKicker:"Escolha um jogo",shellTitle:"O que vamos jogar?",shellSetupKicker:"Configurações",shellStartRound:"Iniciar rodada",shellRoundRunning:"Rodada em andamento",shellBackToCatalog:"Voltar aos jogos",shellRosterEmpty:"Ainda não há ninguém. Escaneie o código para entrar.",roomExpiryTitle:"A sala vai fechar em breve",roomExpiryExtend:"Prorrogar por 1 hora",roomExpiryExtending:"Prorrogando…",roomExpiryExtended:"A sala foi prorrogada por uma hora.",roundPausedTitle:"Rodada pausada",roundPausedByScreen:"O menu do anfitrião está aberto.",roundPausedHint:"A rodada continua quando o menu for fechado.",hostControlRequestTitle:"Transferir o controle?",hostControlRequestHint:"A seleção de jogos, o início das rodadas e a lista de jogadores passam para o celular.",hostControlAllow:"Permitir",hostControlDeny:"Recusar",hostControlDelegatedTitle:"Controle pelo celular",hostControlReclaim:"Retomar o controle",languageLabel:"Idioma",themeLabel:"Tema",themeLight:"Claro",themeDark:"Escuro",phoneController:"Controle pelo celular",showPhoneController:"Mostrar controle pelo celular",hide:"Ocultar",fullscreen:"Tela cheia",exitFullscreen:"Sair da tela cheia",fpsLabel:"FPS",musicVolumeLabel:"Música",soundEffectsVolumeLabel:"Efeitos sonoros",hostControlsTitle:"Controles do anfitrião",hostControlsSubtitle:"Áudio, vídeo, idioma, jogadores",close:"Fechar",noGame:"Nenhum jogo",connected:"Conectado",waitingForRoom:"Aguardando uma sala",offline:"Offline",connectionMissing:"Sem conexão",players:"Jogadores",selected:"Selecionado",lobby:"Sala de espera",connectedShort:"conectado",noPlayersJoined:"Ninguém entrou ainda.",noPlayersConnected:"Ainda não há jogadores conectados.",roomListPending:"A lista aparece assim que uma sala for criada.",moderationAllowed:"Você pode remover jogadores antes ou entre rodadas.",moderationLocked:"Não é possível remover jogadores durante uma rodada.",ready:"pronto",waiting:"aguardando",reconnecting:"reconectando",notReady:"não está pronto",kick:"Remover",roomCode:"CÓDIGO DA SALA",join:"Entrar",lobbyTitle:"Sala de espera",lobbyPlayersTitle:"Jogadores na sala",quickStartTitle:"Início rápido",gameSelectionFallback:"Seleção de jogos",gameSelectRoundActiveSubtitle:"O catálogo está aberto. Aguarde o fim da rodada para escolher e iniciar outro jogo.",gameSelectAutoReadySubtitle:"Escolha um jogo com o mouse ou uma tecla numérica. A rodada começa quando todos estiverem prontos.",gameSelectClassicSubtitle:"Escolha um jogo com o mouse ou uma tecla numérica. Pressione Espaço para iniciar a rodada.",playerStatusTitle:"Status dos jogadores",noActiveGameTitle:"Nenhum jogo em andamento",noActiveGameSelectLine:"Escolha um cartão de jogo.",noActiveGameRoundActiveLine:"Você pode escolher outro jogo aqui quando a rodada terminar.",noActiveGameStartLine:"Dependendo do jogo, a rodada começa quando todos estiverem prontos ou ao pressionar Espaço.",activeRoundLockedLine:"Você poderá escolher outro jogo quando a rodada terminar.",setupChoicePendingLine:"Todos precisam fazer sua escolha primeiro.",autoReadyLine:"Todos precisam confirmar no celular que estão prontos.",spaceStartLine:"Pressione Espaço para começar assim que houver jogadores suficientes.",setupControlsLine:"Você pode ajustar as opções do jogo aqui.",afterRoundSwitchLine:"Você pode trocar de jogo quando a rodada terminar.",autoStartsWhenReadyLine:"A rodada começa automaticamente quando todos estiverem prontos.",readyVisibleLine:"Acompanhe aqui quem está pronto e o status da rodada.",setupFollowsTitle:"Próxima etapa: configurações",readyToStartTitle:"Tudo pronto para começar",backToMenu:"Voltar ao menu",backToMenuShort:"Menu",gameLobbySubtitle:"Configurem a rodada e comecem juntos.",gameLobbySetupTitle:"Configuração da rodada",characterSelecting:"Escolhendo personagem",errorLabel:"Erro",roomPrefix:"Sala",hostCreatingRoom:"Criando sala…",hostConnecting:"Conectando ao servidor…",scanQr:"Escaneie o código QR ou abra o link no celular",hostPageHint:"Abra o link do controle ou escaneie o código QR com o celular.",serverOnline:"Servidor online",serverOffline:"Servidor offline",readyNextTitle:"Prontos para a próxima rodada",shellNeedsPlayers:e=>`Faltam ${e} jogadores.`,shellReadyCount:(e,t)=>`${e} de ${t} prontos`,roomExpiryBody:e=>`A sala fecha em cerca de ${e} minutos.`,roomExpiryCountdown:e=>`A sala fecha em ${e}.`,roundPausedByPlayer:e=>`${e} abriu o menu do anfitrião.`,hostControlRequestBody:e=>`${e} quer assumir o controle.`,hostControlDelegatedBody:e=>`${e} está no controle.`,playerRange:(e,t)=>`${e}–${t} jogadores`,kickPlayer:e=>`Remover ${e}`,playersConnected:(e,t)=>`Jogadores conectados: ${e}/${t}`,morePlayers:e=>`+${e} jogadores`,quickStartLines:["Escolha um jogo com o mouse ou uma tecla numérica.","A rodada começa automaticamente ou com a tecla Espaço."],lifecycle:e=>({lobby:"Sala de espera",game_selected:"Jogo selecionado",round_intro:"Introdução",countdown:"Contagem regressiva",playing:"Em jogo",locked:"Bloqueada",result:"Resultado",scoreboard:"Classificação",finished:"Encerrada"})[e]??e}},Pt="open-party-lab.host-language";function Tn(){if(typeof window>"u"||typeof window.localStorage>"u")return"en";const e=window.localStorage.getItem(Pt);return e?xt(e):"en"}function je(e){typeof window>"u"||typeof window.localStorage>"u"||window.localStorage.setItem(Pt,e)}const Pn={de:{showRules:"Regeln anzeigen",shuffleTeams:"Teams neu mischen",reconnectingToRoom:"Verbindung unterbrochen. Dein Raum wird automatisch wieder verbunden…",connectionFailed:"Verbindung zum Server fehlgeschlagen",tryAgainOffline:"Keine Verbindung. Bitte erneut versuchen.",tryAgainTimeout:"Keine Antwort. Bitte erneut versuchen.",shellKicker:"Spiel waehlen",shellTitle:"Was spielen wir?",shellSetupKicker:"Einstellungen",shellStartRound:"Runde starten",shellRoundRunning:"Runde laeuft",shellBackToCatalog:"Zur Auswahl",shellRosterEmpty:"Noch niemand da. Code scannen zum Beitreten.",shellNeedsPlayers:e=>e===1?"Es fehlt noch 1 Spieler.":`Es fehlen noch ${e} Spieler.`,shellReadyCount:(e,t)=>`${e} von ${t} bereit`,roomExpiryTitle:"Raum laeuft bald ab",roomExpiryBody:e=>`Dieser Raum wird in etwa ${e} Minuten geschlossen.`,roomExpiryExtend:"Um 1 Stunde verlaengern",roomExpiryExtending:"Verlaengere...",roomExpiryExtended:"Raum um eine Stunde verlängert.",roomExpiryCountdown:e=>`Dieser Raum wird in ${e} geschlossen.`,roundPausedTitle:"Runde angehalten",roundPausedByPlayer:e=>`${e} hat das Host-Menue geoeffnet.`,roundPausedByScreen:"Das Host-Menue ist geoeffnet.",roundPausedHint:"Es geht weiter, sobald das Menue geschlossen wird.",hostControlRequestTitle:"Steuerung uebernehmen?",hostControlRequestBody:e=>`${e} moechte den Host steuern.`,hostControlRequestHint:"Spielauswahl, Rundenstart und Spielerverwaltung wandern aufs Handy.",hostControlAllow:"Erlauben",hostControlDeny:"Ablehnen",hostControlDelegatedTitle:"Handy steuert",hostControlDelegatedBody:e=>`${e} steuert den Host.`,hostControlReclaim:"Zurueckholen",languageLabel:"Sprache",themeLabel:"Design",themeLight:"Hell",themeDark:"Dunkel",phoneController:"Handy-Controller",showPhoneController:"Handy-Controller anzeigen",hide:"Verstecken",fullscreen:"Vollbild",exitFullscreen:"Vollbild beenden",fpsLabel:"FPS",musicVolumeLabel:"Musik",soundEffectsVolumeLabel:"Soundeffekte",hostControlsTitle:"Host-Steuerung",hostControlsSubtitle:"Audio, Bild, Sprache, Spieler",close:"Schliessen",noGame:"Kein Spiel",connected:"Verbunden",waitingForRoom:"Warte auf Raum",offline:"Offline",connectionMissing:"Verbindung fehlt",players:"Spieler",playerRange:(e,t)=>`${e}-${t} Spieler`,selected:"Ausgewaehlt",lobby:"Lobby",connectedShort:"verbunden",noPlayersJoined:"Noch keine Spieler beigetreten.",noPlayersConnected:"Noch keine Spieler verbunden.",roomListPending:"Sobald ein Raum da ist, erscheint die Liste hier.",moderationAllowed:"Spieler koennen im Lobby- oder Zwischenrunden-Zustand entfernt werden.",moderationLocked:"Waehrend einer aktiven Runde ist Kicken gesperrt.",ready:"bereit",waiting:"wartet",reconnecting:"verbindet neu",notReady:"nicht bereit",kick:"Kicken",kickPlayer:e=>`Spieler ${e} kicken`,roomCode:"RAUMCODE",join:"Join",lobbyTitle:"Party Lobby",lobbyPlayersTitle:"Spieler in der Lobby",quickStartTitle:"Schnellstart",quickStartLines:["Klick oder Zahlentaste waehlt ein Spiel.","Start danach automatisch oder mit SPACE."],gameSelectionFallback:"Spielauswahl",gameSelectRoundActiveSubtitle:"Die Spieluebersicht ist offen. Solange eine Runde laeuft, bleiben Auswahl und Start gesperrt.",gameSelectAutoReadySubtitle:"Spiel per Maus oder Zahlentaste wechseln. Ready-basierte Runden starten automatisch.",gameSelectClassicSubtitle:"Spiel per Maus oder Zahlentaste wechseln. Standard-Runden starten mit SPACE.",playerStatusTitle:"Spielerstatus",noActiveGameTitle:"Noch kein Spiel aktiv",noActiveGameSelectLine:"Waehle oben eine Spielkarte aus.",noActiveGameRoundActiveLine:"Die aktuelle Runde laeuft noch. Nach dem Ende kannst du hier wieder ein neues Spiel waehlen.",noActiveGameStartLine:"Danach startet die Runde je nach Spiel automatisch ueber Bereitschaft oder klassisch mit SPACE.",playersConnected:(e,t)=>`Spieler verbunden: ${e}/${t}`,activeRoundLockedLine:"Aktive Runde laeuft gerade. Die Auswahl bleibt sichtbar, ist aber bis zum Rundenende gesperrt.",setupChoicePendingLine:"Alle Spieler muessen zuerst ihre Auswahl treffen.",autoReadyLine:"Alle Spieler muessen am Handy bereit sein.",spaceStartLine:"SPACE startet die Runde, sobald genug Spieler verbunden sind.",setupControlsLine:"Dieses Spiel hat Setup-Optionen, die direkt hier gesetzt werden.",afterRoundSwitchLine:"Nach dem Rundenende kannst du hier wieder frei umschalten.",autoStartsWhenReadyLine:"Sobald alle wieder bereit sind, startet die Runde automatisch.",readyVisibleLine:"Bereitschaft und Startstatus bleiben hier sichtbar.",setupFollowsTitle:"Setup folgt",readyToStartTitle:"Startbereit",backToMenu:"Zum Hauptmenue",backToMenuShort:"Menue",gameLobbySubtitle:"Stellt die Runde ein und startet gemeinsam.",gameLobbySetupTitle:"Rundeneinstellungen",characterSelecting:"Charakter waehlt noch",morePlayers:e=>`+${e} weitere Spieler`,errorLabel:"Fehler",roomPrefix:"Raum",hostCreatingRoom:"Raum wird erstellt ...",hostConnecting:"Verbinde Host mit Server ...",scanQr:"QR scannen oder Link am Handy oeffnen",hostPageHint:"Am Handy immer den angezeigten Controller-Link oder QR-Code verwenden.",serverOnline:"Server online",serverOffline:"Server offline",readyNextTitle:"Bereit fuer die naechste Runde",lifecycle:e=>e},en:{showRules:"Szabályok",shuffleTeams:"Csapatok keverése",reconnectingToRoom:"Megszakadt a kapcsolat. Automatikus újracsatlakozás…",connectionFailed:"Nem sikerült csatlakozni a szerverhez",tryAgainOffline:"Nincs kapcsolat. Próbáld újra.",tryAgainTimeout:"Nincs válasz. Próbáld újra.",shellKicker:"Válassz játékot",shellTitle:"Mit játsszunk?",shellSetupKicker:"Beállítások",shellStartRound:"Kör indítása",shellRoundRunning:"A kör fut",shellBackToCatalog:"Vissza a játékokhoz",shellRosterEmpty:"Még nincs itt senki. Olvassátok be a QR-kódot!",shellNeedsPlayers:e=>`Még ${e} játékos kell.`,shellReadyCount:(e,t)=>`${e} / ${t} kész`,roomExpiryTitle:"A szoba hamarosan lejár",roomExpiryBody:e=>`Ez a szoba kb. ${e} perc múlva bezár.`,roomExpiryExtend:"Hosszabbítás +1 órával",roomExpiryExtending:"Hosszabbítás...",roomExpiryExtended:"Szoba meghosszabbítva 1 órával.",roomExpiryCountdown:e=>`A szoba ${e} múlva bezár.`,roundPausedTitle:"Kör szüneteltetve",roundPausedByPlayer:e=>`${e} megnyitotta a host menüt.`,roundPausedByScreen:"A host menü nyitva van.",roundPausedHint:"A játék folytatódik, amint bezárják a menüt.",hostControlRequestTitle:"Átadod az irányítást?",hostControlRequestBody:e=>`${e} szeretné irányítani a TV-t.`,hostControlRequestHint:"A játékválasztás, körindítás és játékoslista átkerül a telefonjára.",hostControlAllow:"Engedélyezés",hostControlDeny:"Elutasítás",hostControlDelegatedTitle:"Telefonos irányítás aktív",hostControlDelegatedBody:e=>`${e} irányítja a TV-t.`,hostControlReclaim:"Visszavétel",languageLabel:"Nyelv",themeLabel:"Téma",themeLight:"Világos",themeDark:"Sötét",phoneController:"Telefonos kontroller",showPhoneController:"Telefonos kontroller mutatása",hide:"Elrejtés",fullscreen:"Teljes képernyő",exitFullscreen:"Kilépés a teljes képernyőből",fpsLabel:"FPS",musicVolumeLabel:"Zene",soundEffectsVolumeLabel:"Hangeffektek",hostControlsTitle:"Host beállítások",hostControlsSubtitle:"Hang, kép, nyelv, játékosok",close:"Bezárás",noGame:"Nincs játék",connected:"Csatlakozva",waitingForRoom:"Várakozás a szobára",offline:"Offline",connectionMissing:"Nincs kapcsolat",players:"Játékosok",playerRange:(e,t)=>`${e}-${t} játékos`,selected:"Kiválasztva",lobby:"Váróterem",connectedShort:"csatlakozva",noPlayersJoined:"Még nem csatlakozott senki.",noPlayersConnected:"Még nincs csatlakozott játékos.",roomListPending:"A játékoslista a szoba létrejötte után jelenik meg.",moderationAllowed:"Játékosok eltávolíthatók a váróteremben vagy körök között.",moderationLocked:"Aktív kör közben nem lehet játékost kirúgni.",ready:"kész",waiting:"várakozik",reconnecting:"újracsatlakozik",notReady:"nincs kész",kick:"Kirúgás",kickPlayer:e=>`${e} eltávolítása`,roomCode:"SZOBAKÓD",join:"Csatlakozás",lobbyTitle:"Buli Váróterem",lobbyPlayersTitle:"Játékosok a szobában",quickStartTitle:"Gyors indítás",quickStartLines:["Kattints vagy nyomj számgombot egy játék kiválasztásához.","Ezután automatikusan vagy SPACE-szel indul a kör."],gameSelectionFallback:"Játékválasztó",gameSelectRoundActiveSubtitle:"A játéklista nyitva van. Kör közben a választás és az indítás zárolva van.",gameSelectAutoReadySubtitle:"Válassz játékot egérrel vagy számgombokkal. A kör automatikusan indul, ha mindenki kész.",gameSelectClassicSubtitle:"Válassz játékot egérrel vagy számgombokkal. Indítás SPACE-szel.",playerStatusTitle:"Játékos állapot",noActiveGameTitle:"Nincs aktív játék",noActiveGameSelectLine:"Válassz egy játékkártyát fent.",noActiveGameRoundActiveLine:"A jelenlegi kör még fut. Amint véget ér, választhatsz új játékot.",noActiveGameStartLine:"Ezután a kör automatikusan vagy SPACE gombbal indul.",playersConnected:(e,t)=>`Csatlakozva: ${e}/${t}`,activeRoundLockedLine:"Aktív kör fut. A választó látható marad, de a kör végéig zárolt.",setupChoicePendingLine:"Minden játékosnak választania kell először.",autoReadyLine:"Minden játékosnak Kész-re kell nyomnia a telefonján.",spaceStartLine:"A SPACE elindítja a kört, ha elég játékos van.",setupControlsLine:"Ennél a játéknál itt állíthatók be a kör részletei.",afterRoundSwitchLine:"A kör végén újra szabadon válthatsz játékot.",autoStartsWhenReadyLine:"Amint mindenki újra kész, a kör automatikusan indul.",readyVisibleLine:"A készültségi állapot itt követhető.",setupFollowsTitle:"Következő: Beállítások",readyToStartTitle:"Indulásra kész",backToMenu:"Vissza a menübe",backToMenuShort:"Menü",gameLobbySubtitle:"Állítsátok be a kört és indulhat a játék!",gameLobbySetupTitle:"Kör beállításai",characterSelecting:"Karakterválasztás",morePlayers:e=>`+${e} további játékos`,errorLabel:"Hiba",roomPrefix:"Szoba",hostCreatingRoom:"Szoba létrehozása ...",hostConnecting:"Csatlakozás a szerverhez ...",scanQr:"Olvasd be a QR-kódot vagy nyisd meg a linket telefonon",hostPageHint:"Telefonon mindig a kijelzett kontroller linket vagy QR-kódot használd.",serverOnline:"Szerver online",serverOffline:"Szerver offline",readyNextTitle:"Készen a következő körre",lifecycle:e=>{switch(e){case"lobby":return"váróterem";case"game_selected":return"kiválasztva";case"round_intro":return"bevezető";case"countdown":return"visszaszámlálás";case"playing":return"játékban";case"locked":return"zárolva";case"result":return"eredmény";case"scoreboard":return"ranglista";case"finished":return"vége";default:return e}}},...En};function U(e){return Pn[xt(e)]}const Rt={...nn},Rn=new Set(["round_intro","countdown","playing","locked","result","scoreboard","finished"]);function zn(e){return e?Rt[e]??null:null}function zt(e){if(!e.room)return{kind:"boot"};if(e.sceneOverride==="catalog")return{kind:"shell"};const t=Et(e.room),n=zn(e.room.selectedGameId);return t&&n&&Rn.has(t)?{kind:"game",game:n}:{kind:"shell"}}function An(e){return(e==null?void 0:e.roundCompletionMode)==="wait_for_ready"}const it="opl-shell-styles",Mn=`
.opl-rules-preview { padding: 12px 16px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); line-height: 1.5; }
.opl-rules-preview summary { cursor: pointer; font-weight: 700; padding: 6px 0; }
.opl-rules-preview h3 { margin: 16px 0 6px; }
.opl-rules-preview ul { margin: 0; padding-left: 22px; }
.opl-shell {
  position: fixed;
  inset: 0;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  grid-template-columns: minmax(0, 1fr) 290px;
  font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif;
  color: #f8fafc;
  background:
    radial-gradient(ellipse 70% 45% at 15% 8%, rgba(232, 30, 134, 0.22) 0%, transparent 65%),
    radial-gradient(ellipse 65% 45% at 88% 12%, rgba(37, 99, 235, 0.28) 0%, transparent 65%),
    #070B19;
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

/* ---------- PartyBox topbar ---------- */

.opl-topbar {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 12px;
  padding: 8px 16px;
  min-height: 54px;
  background: rgba(11, 15, 34, 0.92);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.14);
  z-index: 40;
}

.opl-topbar-left,
.opl-topbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.opl-pb-back {
  display: inline-flex;
  align-items: center;
  padding: 7px 14px;
  border-radius: 999px;
  background: linear-gradient(135deg, #f59e0b, #d97706);
  color: #070b19;
  font-weight: 900;
  font-size: 13px;
  text-decoration: none;
}

.opl-pb-brand {
  font-weight: 900;
  font-size: 14px;
  letter-spacing: 0.08em;
  color: #fbbf24;
  padding: 0 6px;
}

.opl-top-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 13px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.16);
  color: #f8fafc;
  font-size: 12px;
  font-weight: 700;
  transition: background 140ms ease, border-color 140ms ease;
}

.opl-top-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(245, 158, 11, 0.6);
}

.opl-solo-btn {
  margin-top: 10px;
  width: 100%;
  padding: 10px 12px;
  border-radius: 12px;
  background: linear-gradient(135deg, #f59e0b, #d97706);
  color: #070b19;
  font-weight: 900;
  font-size: 13px;
  box-shadow: 0 8px 20px rgba(245, 158, 11, 0.25);
}

.opl-solo-drawer {
  position: fixed;
  top: 66px;
  right: 14px;
  bottom: 14px;
  width: min(410px, calc(100vw - 28px));
  z-index: 9999;
  display: flex;
  flex-direction: column;
  background: #0b1024;
  border: 2px solid rgba(245, 158, 11, 0.65);
  border-radius: 18px;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.72);
  overflow: hidden;
  font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif;
}

.opl-solo-fab {
  position: fixed;
  bottom: 14px;
  right: 14px;
  z-index: 9998;
  padding: 10px 16px;
  border-radius: 999px;
  border: 1px solid rgba(253, 230, 138, 0.75);
  background: linear-gradient(135deg, #f59e0b, #d97706);
  color: #070b19;
  font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif;
  font-weight: 900;
  font-size: 13px;
  cursor: pointer;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55);
}
.opl-solo-fab[hidden] { display: none; }

@media (min-width: 901px) {
  .opl-shell.opl-solo-open {
    padding-right: 430px;
  }
}

.opl-solo-drawer[hidden] { display: none; }

.opl-solo-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background: rgba(15, 23, 42, 0.96);
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
  font-size: 12px;
  font-weight: 900;
  color: #fbbf24;
}

.opl-solo-frame {
  flex: 1;
  width: 100%;
  border: none;
  background: #070B19;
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
  background: linear-gradient(135deg, #f59e0b, #d97706);
  border-color: #fde68a;
  color: #070b19;
  font-weight: 800;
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
  background: #f59e0b;
  border-color: #fde68a;
  color: #070b19;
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
  font-weight: 800;
  color: #070b19;
  background: linear-gradient(135deg, #f59e0b, #d97706);
  border-radius: 13px;
  box-shadow: var(--shadow-card);
  transition: background 150ms ease, transform 150ms ease, box-shadow 150ms ease;
}

.opl-start:hover:not(:disabled) {
  filter: brightness(1.08);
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
  .opl-shell {
    display: flex;
    flex-direction: column;
    overflow-y: auto;
  }
  .opl-topbar {
    flex: none;
    height: auto;
    padding: 8px 12px;
    gap: 8px;
  }
  .opl-top-btn, .opl-pb-back {
    padding: 6px 10px;
    font-size: 11px;
  }
  .opl-main {
    overflow: visible;
    padding: 14px 14px 10px;
    flex: none;
  }
  .opl-board {
    overflow: visible;
  }
  .opl-catalog {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 10px;
  }
  .opl-rail {
    position: static;
    width: 100%;
    height: auto;
    border-left: none;
    border-top: 1px solid var(--line);
    padding: 14px;
    box-shadow: none;
    flex: none;
  }
  .opl-room-card {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    gap: 10px 14px;
    text-align: left;
  }
  .opl-room-code {
    font-size: 30px;
    letter-spacing: 4px;
    text-indent: 0;
    margin: 0;
  }
  .opl-qr {
    width: 88px;
    height: 88px;
    margin: 0;
    grid-row: 1 / span 3;
    grid-column: 2;
  }
  .opl-solo-btn {
    grid-column: 1 / -1;
    margin-top: 4px;
  }
  .opl-solo-drawer {
    top: auto;
    bottom: 0;
    left: 0;
    right: 0;
    width: 100%;
    height: 44dvh;
    border-radius: 18px 18px 0 0;
    border-bottom: none;
  }
  .opl-shell.opl-solo-open {
    padding-bottom: 45dvh;
  }
}

@media (max-width: 640px) {
  .opl-main { padding: 12px; }
}
`;function $n(){if(document.getElementById(it))return;const e=document.createElement("style");e.id=it,e.textContent=Mn,document.head.appendChild(e)}const At={swords:"M3.5 3.5h3l10 10-3 3-10-10v-3zM20.5 3.5h-3l-4.2 4.2 3 3L20.5 6.5v-3zM6 17l-2.5 2.5M18 17l2.5 2.5M14.5 14.5L17 17l-2 2-2.5-2.5",brush:"M4 20c0-2 1-3 3-3 1.7 0 3 1.3 3 3H4zM10 17l9-9a2.1 2.1 0 0 0-3-3l-9 9",cards:"M9 8.5h7.5a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H9a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 9 8.5zM11 5.6l6.6-1.8a1.5 1.5 0 0 1 1.8 1l2 7.6M12.7 13.4h.01",chat:"M20 12a7 7 0 0 1-7 7H8l-4 3v-4.4A7 7 0 0 1 6.5 6.4 7 7 0 0 1 13 5a7 7 0 0 1 7 7z",cannon:"M3 18h5M5.5 18v-3M8 15l10-6M8 15l-1.5-3L17 6l1.5 3M19 19h2M15 19h2",car:"M4 15h16M5 15l1.6-4.4A2 2 0 0 1 8.5 9h7a2 2 0 0 1 1.9 1.6L19 15M5 15v3M19 15v3M8 18.5h1M15 18.5h1",bird:"M3.5 10.5c3.2-4.5 6.4-4.5 8.5 0 2.1-4.5 5.3-4.5 8.5 0M8 17c2-3 4.2-3 5.8 0",mask:"M4.5 6.5c5-1.6 10-1.6 15 0 0 7-3 12.5-7.5 12.5S4.5 13.5 4.5 6.5zM8.5 11c.9-.8 2.1-.8 3 0M12.5 11c.9-.8 2.1-.8 3 0M10 15.5c1.3.9 2.7.9 4 0",bolt:"M13 3L5 14h6l-1 7 8-11h-6l1-7z",sparkles:"M12 4l1.7 4.3L18 10l-4.3 1.7L12 16l-1.7-4.3L6 10l4.3-1.7L12 4zM18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8z",wand:"M5 19L15 9M15 9l1.5-1.5a2.1 2.1 0 0 1 3 3L18 12M9 4v3M7.5 5.5h3M18 15v2.5M16.75 16.25h2.5",tower:"M8 20V9l4-4 4 4v11M8 20h8M6 20h12M10.5 20v-4h3v4M9 9h6",drama:"M3 4.5h8v6.5a4 4 0 0 1-8 0V4.5zM5.5 7h.01M8.5 7h.01M5.5 9.5c.9.7 2.1.7 3 0M13 8.5h8V15a4 4 0 0 1-8 0V8.5zM15.5 11h.01M18.5 11h.01M15.5 14c.9-.7 2.1-.7 3 0",question:"M9 9a3 3 0 1 1 4.2 2.8c-.8.4-1.2 1-1.2 1.9v.6M12 18h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",ghost:"M5 20V10a7 7 0 0 1 14 0v10l-2.3-1.8L14.4 20 12 18.2 9.6 20l-2.3-1.8L5 20zM9.5 10h.01M14.5 10h.01",hand:"M9 12V5.5a1.5 1.5 0 0 1 3 0V11M12 11V4.5a1.5 1.5 0 0 1 3 0V11M15 11V6.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a5 5 0 0 1-4.3-2.5L6 15.5a1.6 1.6 0 0 1 2.6-1.9L9 14",grid:"M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",puck:"M12 6c4.4 0 8 1.1 8 2.5v7c0 1.4-3.6 2.5-8 2.5s-8-1.1-8-2.5v-7C4 7.1 7.6 6 12 6zM4 8.5c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5",star:"M12 4l2.4 5.2 5.6.7-4.1 3.9 1.1 5.6-5-2.8-5 2.8 1.1-5.6L4 9.9l5.6-.7L12 4z"},Gn="star";function jn(e){return typeof e=="string"&&e in At}function Mt(e,t,n){if(t)return`<img src="${t}" alt="" width="${n}" height="${n}" class="opl-glyph-img" />`;const o=jn(e)?e:Gn;return`<svg viewBox="0 0 24 24" width="${n}" height="${n}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${At[o]}" /></svg>`}const In={catalog:"M4 5h6v6H4zM14 5h6v6h-6zM4 15h6v4H4zM14 15h6v4h-6z",settings:"M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-3-1.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0-1.2-2.9H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.3-3l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 2.9-1.2V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 3 1.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.6 1z",theme:"M12 3v2M12 19v2M5 12H3M21 12h-2M6.3 6.3L4.9 4.9M19.1 19.1l-1.4-1.4M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",crown:"M4 8l3.5 3L12 5l4.5 6L20 8l-1.5 10h-13L4 8z",phone:"M9 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM11 18h2",kick:"M9 9l6 6M15 9l-6 6M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",users:"M15.5 20v-2a3.5 3.5 0 0 0-3.5-3.5H7A3.5 3.5 0 0 0 3.5 18v2M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20.5 20v-2a3.5 3.5 0 0 0-2.6-3.4M16 4.1a3.5 3.5 0 0 1 0 6.8",back:"M15 5l-7 7 7 7",play:"M7 5l11 7-11 7V5z",fullscreen:"M8 4H4v4M16 4h4v4M20 16v4h-4M4 16v4h4",dots:"M6 12h.01M12 12h.01M18 12h.01",check:"M5 12.5l4.5 4.5L19 7"};function fe(e,t,n=1.7){return`<svg viewBox="0 0 24 24" width="${t}" height="${t}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="${n}" stroke-linecap="round" stroke-linejoin="round"><path d="${In[e]}" /></svg>`}const Hn={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function P(e){return String(e).replace(/[&<>"']/g,t=>Hn[t]??t)}const $t={"arena-survivor":{name:"Aréna Túlélő",eyebrow:"AKCIÓ"},buzzwort:{name:"Tabu (Buzzwort)",eyebrow:"SZÓJÁTÉK"},"chaos-kommando":{name:"Káosz-Kommandó",eyebrow:"TAKTIKAI AKCIÓ"},"drift-racer":{name:"Drift Verseny",eyebrow:"VERSENY"},"card-table":{name:"Kártyaasztal",eyebrow:"KÁRTYA"},"magic-arena":{name:"Magic Aréna 3D",eyebrow:"VARÁZSLAT"},"magic-duell":{name:"Varázspárbaj",eyebrow:"PÁRBAJ"},"minions-td":{name:"Minions TD",eyebrow:"STRATÉGIA"},"air-hockey":{name:"Léghoki",eyebrow:"PÁRBAJ"},"dungeon-guild":{name:"Dungeon-Gilde 3D",eyebrow:"KALAND"},"dungeon-party":{name:"Dungeon Party",eyebrow:"KOOPERATÍV"},imposter:{name:"Imposztor",eyebrow:"BLÖFF"},"light-trails":{name:"Fénymotorok",eyebrow:"ARCADE"},pantomime:{name:"Pantomim",eyebrow:"MUTOGATÁS"},schattenjagd:{name:"Árnyékvadászat",eyebrow:"AKCIÓ"},"studenten-activity":{name:"Activity Plus",eyebrow:"BULIJÁTÉK"}};function nt(e){var t;return((t=$t[e.id])==null?void 0:t.name)??e.displayName}function Gt(e){var t,n;return((t=$t[e.id])==null?void 0:t.eyebrow)??ye(((n=e.visual)==null?void 0:n.eyebrow)??"")}const dt={mode:"Játékmód",circuit:"Pálya","engine class":"Géposztály","grand prix (rotate)":"Nagydíj (Váltakozó)",laps:"Körök",track:"Pálya",items:"Tárgyak","ai opponents":"AI ellenfelek","art style":"Vizuális stílus",difficulty:"Nehézség","unlock run":"Kör feloldása",wave:"Hullám",classic:"Klasszikus",rounds:"Körök száma","round count":"Körök száma",time:"Időkorlát",duration:"Időtartam",speed:"Sebesség",teams:"Csapatok","team mode":"Csapatmód",map:"Pálya",arena:"Aréna","score limit":"Célpontszám",points:"Pontszám",goal:"Cél",category:"Kategória",categories:"Kategóriák",language:"Nyelv",weapons:"Fegyverek","friendly fire":"Baráti tűz",bots:"Botok",ai:"Botok",preset:"Előbeállítás",variant:"Változat",fast:"Gyors",normal:"Normál",hard:"Nehéz",easy:"Könnyű",short:"Rövid",medium:"Közepes",long:"Hosszú",standard:"Normál",chaos:"Káosz",random:"Véletlenszerű",all:"Mind",none:"Nincs",off:"Ki",on:"Be",ready:"Kész",confirm:"Megerősítés",start:"Indítás"};function ye(e){const t=String(e??"").trim();if(!t)return"";const n=t.toLowerCase();return dt[n]?dt[n]:t}function jt(e){var n;const t=((n=e.visual)==null?void 0:n.accent)??"#F59E0B";return`--tile-accent:${P(t)};--tile-tint:color-mix(in srgb, ${P(t)} 18%, var(--surface));`}function Bn(e,t){var a,r;const n=Gt(e),o=nt(e);return`
    <button type="button" class="opl-tile" style="${jt(e)}"
            data-action="select-game" data-game-id="${P(e.id)}"
            aria-label="${P(o)}">
      <span class="opl-tile-art">${Mt((a=e.visual)==null?void 0:a.icon,(r=e.visual)==null?void 0:r.iconPath,40)}</span>
      <span class="opl-tile-body">
        ${n?`<span class="opl-tile-eyebrow">${P(n)}</span>`:""}
        <span class="opl-tile-name">${P(o)}</span>
        <span class="opl-tile-meta">${fe("users",13)}${e.minPlayers}–${e.maxPlayers}</span>
      </span>
    </button>
  `}function Vn(e,t,n,o){const a=String(t),r=e.options.map(l=>`
        <button type="button" class="opl-option"
                aria-pressed="${l.id===a?"true":"false"}"
                ${n?"disabled":""}
                data-action="setup-select"
                data-action-key="${P(e.actionKey??e.id)}"
                data-value="${P(l.id)}">
          ${P(ye(l.label))}
        </button>`).join("");return`
    <div class="opl-field">
      <p class="opl-field-label">${P(ye(e.label))}</p>
      <div class="opl-options">${r}</div>
    </div>
  `}function qn(e,t,n){const o=String(t)===e.onValue,a=o?e.offValue:e.onValue;return`
    <button type="button" class="opl-toggle" aria-pressed="${o?"true":"false"}"
            ${n?"disabled":""}
            data-action="setup-select"
            data-action-key="${P(e.actionKey??e.id)}"
            data-value="${P(a)}"
            ${e.description?`title="${P(e.description)}"`:""}>
      <span class="opl-toggle-box" aria-hidden="true">✓</span>
      <span class="opl-toggle-text">${P(ye(e.label))}</span>
    </button>
  `}function Fn(e,t,n){const o=typeof t=="number"?t:Number(t),a=Number.isFinite(o)?o:e.defaultValue,r=P(e.actionKey??e.id),l=(u,h,m)=>`
    <button type="button" ${m||n?"disabled":""}
            data-action="setup-number" data-action-key="${r}"
            data-value="${a+u}" aria-label="${P(e.label)} ${h}">${h}</button>`;return`
    <div class="opl-field">
      <p class="opl-field-label">${P(ye(e.label))}</p>
      <div class="opl-stepper">
        ${l(-e.step,"−",a-e.step<e.min)}
        <output>${a}</output>
        ${l(e.step,"+",a+e.step>e.max)}
      </div>
    </div>
  `}function Nn(e,t,n,o){const a=e.lobbySetup;if(!a)return"";const r=a.fields.filter(y=>on(y,a.fields,t)),l=y=>{const v=t[y.settingKey??y.id]??y.defaultValue;return y.kind==="select"?Vn(y,v,n):y.kind==="toggle"?qn(y,v,n):Fn(y,v,n)},u=[];for(const y of r){const v=y.group??null,g=u[u.length-1],L=v!==null?u.find(S=>S.title===v):(g==null?void 0:g.title)===null?g:void 0;if(L){L.html.push(l(y));continue}u.push({title:v,html:[l(y)]})}const h=u.map(y=>y.title===null?y.html.join(""):`
        <div class="opl-group">
          <p class="opl-group-title">${P(ye(y.title))}</p>
          <div class="opl-group-body">${y.html.join("")}</div>
        </div>
      `).join(""),m=a.confirmation,k=m?t[m.settingKey]===!0:!1,c=m?`<div class="opl-field">
         <div class="opl-options">
           <button type="button" class="opl-option" aria-pressed="${k?"true":"false"}"
                   ${n?"disabled":""}
                   data-action="setup-confirm" data-action-type="${P(m.actionType)}">
             ${P(ye(m.label??"Indítás feloldása"))}
           </button>
         </div>
       </div>`:"",i=e.playerSetup,b=(i==null?void 0:i.kind)==="choice"&&i.assignment==="balanced-random"?`<button type="button" class="opl-option" data-action="setup-confirm" data-action-type="shuffle-player-setup" ${n?"disabled":""}>${P(i.shuffleLabel??U(o).shuffleTeams)}</button>`:"";return h+b+c}function On(e,t,n,o){return e?Kn(e,t,n,o):""}function Kn(e,t,n,o){var r,l;const a=U(n);return`
    <section class="opl-open-card" style="${jt(e)}">
      <div class="opl-setup">
        <div class="opl-setup-head">
          <span class="opl-setup-badge">${Mt((r=e.visual)==null?void 0:r.icon,(l=e.visual)==null?void 0:l.iconPath,30)}</span>
          <div class="opl-setup-title">
            <p class="opl-tile-eyebrow">${P(Gt(e)||a.shellSetupKicker)}</p>
            <p class="opl-tile-name" style="font-size:19px;min-height:0">${P(nt(e))}</p>
          </div>
          <button type="button" class="opl-back" data-action="back">
            ${fe("back",15)}${P(a.shellBackToCatalog)}
          </button>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
          <button type="button" data-action="open-solo-controller" class="opl-solo-btn" style="margin-top:0;flex:1;min-width:220px;padding:12px 18px;font-size:14px;">🤖 1 játékos próba (Azonnali indítás)</button>
        </div>
        ${Nn(e,t,o,n)}
      </div>
    </section>
  `}function Dn(e){return e.games.map(t=>Bn(t)).join("")}function Wn(e){const t=e.trim().split(/\s+/).filter(Boolean);return t.length===0?"?":t.length===1?t[0].slice(0,2).toUpperCase():(t[0][0]+t[1][0]).toUpperCase()}function _n(e){const t=e.replace("#",""),n=t.length===3?t.split("").map(l=>l+l).join(""):t,o=Number.parseInt(n,16);if(!Number.isFinite(o)||n.length!==6)return"#ffffff";const a=[o>>16&255,o>>8&255,o&255].map(l=>{const u=l/255;return u<=.03928?u/12.92:((u+.055)/1.055)**2.4});return .2126*a[0]+.7152*a[1]+.0722*a[2]>.45?"#1d1d1b":"#ffffff"}function Un(e,t){const n=U(t.language),o=[];e.id===t.hostControlHolderId&&o.push(`<span class="opl-badge opl-badge-crown" title="${P(n.hostControlDelegatedTitle)}">${fe("crown",16)}</span>`),e.id===t.hostControlRequestId&&o.push(`<span class="opl-badge opl-badge-phone" title="${P(n.hostControlRequestTitle)}">${fe("phone",16)}</span>`),e.isReady&&o.push(`<span class="opl-badge opl-badge-ready" title="${P(n.ready)}">${fe("check",16,2.1)}</span>`);const a=t.canKick?`<button type="button" class="opl-kick" data-action="kick" data-player-id="${P(e.id)}" aria-label="${P(n.kickPlayer(e.name))}">${fe("kick",17)}</button>`:"",r=e.selectedCharacterName?`<span class="opl-field-hint" style="display:block;font-size:11px">${P(e.selectedCharacterName)}</span>`:"";return`
    <div class="opl-player${e.connected?"":" is-offline"}">
      <span class="opl-avatar" style="background:${P(e.color)};color:${_n(e.color)}">${e.avatar?`<img src="${P(e.avatar)}" alt="" width="30" height="30" style="border-radius:50%;object-fit:cover" />`:P(Wn(e.name))}</span>
      <span class="opl-player-name">${P(e.name)}${r}</span>
      ${o.join("")}
      ${a}
    </div>
  `}function Jn(e){const t=U(e.language),n=e.qrDataUrl?`<img class="opl-qr" src="${e.qrDataUrl}" alt="${P(t.scanQr)}" />`:"";return`
    <div class="opl-room-card">
      <p class="opl-room-label">${P(t.roomPrefix)}</p>
      <p class="opl-room-code">${P(e.roomCode)}</p>
      ${n}
      <button type="button" data-action="open-solo-controller" class="opl-solo-btn">📱 1 fős próba (Kontroller)</button>
      <div style="display:flex;gap:6px;margin-top:8px;">
        <button type="button" data-action="add-bot" style="flex:1;padding:6px 8px;border-radius:9px;border:1px solid rgba(56,189,248,0.45);background:rgba(56,189,248,0.14);color:#7dd3fc;font-weight:800;font-size:11px;cursor:pointer;">+1 Bot</button>
        <button type="button" data-action="shuffle-teams" style="flex:1;padding:6px 8px;border-radius:9px;border:1px solid rgba(250,204,21,0.45);background:rgba(250,204,21,0.14);color:#fde047;font-weight:800;font-size:11px;cursor:pointer;">🎲 Csapatok</button>
        <button type="button" data-action="clear-bots" style="flex:1;padding:6px 8px;border-radius:9px;border:1px solid rgba(239,68,68,0.45);background:rgba(239,68,68,0.14);color:#fca5a5;font-weight:800;font-size:11px;cursor:pointer;">🤖 Törlés</button>
      </div>
    </div>
  `}function Qn(e){const t=U(e.language);return e.players.length===0?`<div class="opl-roster-empty">${P(t.shellRosterEmpty)}</div>`:e.players.map(n=>Un(n,e)).join("")}const He="data-opl-shell",_e="opl:open-host-controls",Ue="opl:toggle-fullscreen",ct={head:"",catalog:"",room:"",roster:"",action:""};function Zn(e){return[e.id,e.name,e.avatar??"",e.color,e.isReady?"1":"0",e.connected?"1":"0",e.selectedCharacterName??""].join(":")}function Yn(e,t){var o;const n=e.room;return{roomCode:(n==null?void 0:n.code)??"----",joinUrl:(n==null?void 0:n.joinUrl)??"",qrDataUrl:t,players:(n==null?void 0:n.players)??[],language:(n==null?void 0:n.language)??e.preferredLanguage,canKick:Tt(n),hostControlHolderId:(n==null?void 0:n.hostControl.holderPlayerId)??null,hostControlRequestId:((o=n==null?void 0:n.hostControl.pendingRequest)==null?void 0:o.playerId)??null}}function ut(e,t){const n=U(t),o=e.room,a=(o==null?void 0:o.players)??[],r=o==null?void 0:o.availableGames.find(h=>h.id===o.selectedGameId);if(Se(o))return{label:n.shellRoundRunning,icon:"play",enabled:!1,note:null};if(!r)return{label:n.shellStartRound,icon:"play",enabled:!1,note:n.noActiveGameSelectLine};const u=an(r,o==null?void 0:o.selectedGameSettings)-a.length;if(u>0)return{label:n.shellStartRound,icon:"play",enabled:!1,note:n.shellNeedsPlayers(u)};if(An(r)){const h=a.filter(m=>m.isReady).length;return{label:n.shellReadyCount(h,a.length),icon:"check",enabled:!1,note:n.autoReadyLine}}return{label:n.shellStartRound,icon:"play",enabled:!0,note:null}}function Xn(e){$n();const t=document.createElement("div");t.className="opl-shell",t.hidden=!0,t.innerHTML=`
    <header class="opl-topbar">
      <div class="opl-topbar-left">
        <a href="/" class="opl-pb-back">← Főmenü</a>
        <span class="opl-pb-brand">🥂 PARTYBOX ARÉNA</span>
      </div>
      <div class="opl-topbar-actions">
        <button type="button" class="opl-top-btn" data-action="show-catalog" aria-pressed="true" data-dock="catalog">🎮 Játéklista</button>
        <button type="button" class="opl-top-btn" data-action="open-solo-controller" data-dock="solo">📱 1 fős próba</button>
        <button type="button" class="opl-top-btn" data-action="open-settings" data-dock="settings">⚙️ Beállítások</button>
        <button type="button" class="opl-top-btn" data-action="toggle-fullscreen" data-dock="fullscreen">⛶ Teljes képernyő</button>
      </div>
    </header>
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
  `,document.body.appendChild(t);const n=document.createElement("aside");n.className="opl-solo-drawer",n.hidden=!0,n.innerHTML=`
    <div class="opl-solo-head">
      <span>📱 1 FŐS PRÓBA (KONTROLLER)</span>
      <div style="display:flex;gap:6px;align-items:center;">
        <button type="button" class="opl-pb-back" data-action="solo-start-round" style="padding:4px 10px;font-size:11px;border:none;cursor:pointer;">▶ Indítás</button>
        <button type="button" class="opl-top-btn" data-action="solo-exit-game" title="Vissza a játékokhoz">⏹️ Vissza</button>
        <button type="button" class="opl-top-btn" data-action="popout-solo-controller" title="Megnyitás új ablakban">↗</button>
        <button type="button" class="opl-top-btn" data-action="close-solo-controller" title="Bezárás">✕</button>
      </div>
    </div>
    <iframe class="opl-solo-frame" data-section="solo-frame" title="Telefonos kontroller"></iframe>
  `,document.body.appendChild(n);const o=document.createElement("button");o.type="button",o.className="opl-solo-fab",o.hidden=!0,o.textContent="📱 Kontroller",document.body.appendChild(o);const a=n.querySelector('[data-section="solo-frame"]'),r=s=>{const d=s.detail;d&&a.contentWindow&&a.contentWindow.postMessage({type:"partybox:solo-input",input:d},window.location.origin)},l=s=>{s.origin!==window.location.origin||!s.data||typeof s.data!="object"||s.data.type==="partybox:solo-ready"&&typeof s.data.playerId=="string"&&(window.__OPL_SOLO_PLAYER_ID__=s.data.playerId)};window.addEventListener("opl:solo-input",r),window.addEventListener("message",l);let u=!1,h=!1,m=!1,k="";const c=s=>{var z,j,A,M,F,H,X,ae,re;const d=e.getState(),x=(z=d.room)==null?void 0:z.joinUrl;if(!x)return;if(s!==void 0?s:n.hidden){h=!0,u=!0;const K=(j=d.room)==null?void 0:j.availableGames.find(D=>{var ce;return D.id===((ce=d.room)==null?void 0:ce.selectedGameId)}),Z=(((A=d.room)==null?void 0:A.players)??[]).some(D=>!D.id.startsWith("bot_")),ve=K&&K.minPlayers>1?Math.max(1,K.minPlayers-(Z?0:1)):0;K&&ve>0&&(((M=d.room)==null?void 0:M.players.length)??0)<ve&&e.addBots({targetTotal:ve});const le=(F=K==null?void 0:K.lobbySetup)==null?void 0:F.confirmation;K&&le&&((X=(H=d.room)==null?void 0:H.selectedGameSettings)==null?void 0:X[le.settingKey])!==!0&&e.sendGameHostAction(K.id,{type:le.actionType});let se=x;try{const D=new URL(x,window.location.origin);D.searchParams.set("room",((ae=d.room)==null?void 0:ae.code)??""),D.searchParams.set("solo","1"),D.searchParams.set("lang","en");const ce=D.hash?D.hash.includes("solo=1")?D.hash:`${D.hash}&solo=1`:`#join?room=${encodeURIComponent(((re=d.room)==null?void 0:re.code)??"")}&lang=en&solo=1`;se=`${window.location.origin}${D.pathname}${D.search}${ce}`}catch{}a.src!==se&&(a.src=se),n.hidden=!1,o.hidden=!0,t.classList.add("opl-solo-open")}else n.hidden=!0,o.hidden=!e.getState().room,t.classList.remove("opl-solo-open")};o.addEventListener("click",()=>c(!0)),n.addEventListener("click",s=>{var x,R;const d=(x=s.target)==null?void 0:x.closest("[data-action]");if(d){if(d.dataset.action==="close-solo-controller")u=!1,c(!1);else if(d.dataset.action==="solo-exit-game")u=!1,c(!1),e.returnToGameSelection();else if(d.dataset.action==="solo-start-round")e.startRound();else if(d.dataset.action==="popout-solo-controller"){const z=(R=e.getState().room)==null?void 0:R.joinUrl;z&&window.open(z,"partybox_solo_ctrl","width=430,height=780")}}});const i=s=>t.querySelector(`[data-section="${s}"]`),b={kicker:i("kicker"),title:i("title"),open:i("open"),catalog:i("catalog"),room:i("room"),rosterLabel:i("roster-label"),roster:i("roster"),start:i("start"),note:i("note")},y={catalog:t.querySelector('[data-dock="catalog"]'),fullscreen:t.querySelector('[data-dock="fullscreen"]'),settings:t.querySelector('[data-dock="settings"]')};function v(s,d){const x={catalog:s.shellBackToCatalog,fullscreen:document.fullscreenElement?s.exitFullscreen:s.fullscreen,settings:s.shellSetupKicker};for(const[R,z]of Object.entries(x))y[R].setAttribute("aria-label",z),y[R].title=z}let g={...ct},L=null,S=null,E=null,C=!1,G=!1;function I(s){!s||s===E||(E=s,tt.toDataURL(s,{margin:1,width:264,errorCorrectionLevel:"M",color:{dark:Re.light.color.text,light:Re.light.color.surfaceRaised}}).then(d=>{G||E!==s||(S=d,g.room="",V(e.getState()))}).catch(()=>{E===s&&(E=null)}))}function V(s){const d=s.room;if(!d)return;const x=d.language??s.preferredLanguage,R=U(x),z=rt(d.theme);v(R),z!==L&&(hn(t,z),L=z);const j=d.availableGames.find(Z=>Z.id===d.selectedGameId),A=Yn(s,S),M=ut(s,x),F=Se(d);I(d.joinUrl);const H=`${x}:${(j==null?void 0:j.displayName)??""}`;H!==g.head&&(g.head=H,b.kicker.textContent=j?R.shellSetupKicker:R.shellKicker,b.title.textContent=j?nt(j):R.shellTitle);const X=[x,d.selectedGameId??"",F?"1":"0",d.availableGames.map(Z=>Z.id).join(","),JSON.stringify(d.selectedGameSettings??{})].join("|");X!==g.catalog&&(g.catalog=X,b.open.innerHTML=On(j,d.selectedGameSettings??{},x,F),b.catalog.hidden=!!j,b.catalog.innerHTML=j?"":Dn({games:d.availableGames,selectedGameId:d.selectedGameId,settings:d.selectedGameSettings??{}}));const ae=`${d.code}|${S?"1":"0"}|${x}`;ae!==g.room&&(g.room=ae,b.room.innerHTML=Jn(A));const re=[x,A.canKick?"1":"0",A.hostControlHolderId??"",A.hostControlRequestId??"",d.players.map(Zn).join(";")].join("|");re!==g.roster&&(g.roster=re,b.rosterLabel.innerHTML=`<span>${P(R.players)}</span><span>${d.players.length}</span>`,b.roster.innerHTML=Qn(A));const K=`${M.label}|${M.enabled?"1":"0"}|${M.note??""}|${s.error??""}`;if(K!==g.action){g.action=K,b.start.innerHTML=`${fe(M.icon,18)}<span>${P(M.label)}</span>`,b.start.disabled=!M.enabled;const Z=s.error??M.note;b.note.textContent=Z??"",b.note.classList.toggle("is-error",!!s.error),b.note.style.display=Z?"block":"none"}}function O(s){s!==C&&(C=s,t.hidden=!s,document.documentElement.setAttribute(He,s?"on":"off"),s||(g={...ct},L=null))}t.addEventListener("click",s=>{var j,A;const d=s.target,x=d==null?void 0:d.closest("[data-action]");if(!x)return;const R=e.getState(),z=((j=R.room)==null?void 0:j.selectedGameId)??null;switch(x.dataset.action){case"select-game":{const M=x.dataset.gameId;M&&e.selectGame(M);break}case"back":e.returnToGameSelection();break;case"start-round":e.startRound();break;case"open-solo-controller":c();break;case"add-bot":e.addBots({count:1});break;case"clear-bots":e.clearBots();break;case"shuffle-teams":e.shuffleTeams();break;case"kick":{const M=x.dataset.playerId;M&&e.kickPlayer(M);break}case"setup-select":case"setup-number":{const M=x.dataset.actionKey,F=x.dataset.value;if(z&&M&&F!==void 0){const H=x.dataset.action==="setup-number"?Number(F):F;e.sendGameHostAction(z,{type:"configure-lobby",[M]:H})}break}case"setup-confirm":{const M=x.dataset.actionType;z&&M&&e.sendGameHostAction(z,{type:M});break}case"show-catalog":e.returnToGameSelection();break;case"toggle-theme":e.setTheme(rt((A=R.room)==null?void 0:A.theme)==="dark"?"light":"dark");break;case"open-settings":window.dispatchEvent(new CustomEvent(_e));break;case"toggle-fullscreen":window.dispatchEvent(new CustomEvent(Ue));break}});const _=s=>{var R;if(!C||s.metaKey||s.ctrlKey||s.altKey)return;const d=document.activeElement;if(d instanceof HTMLInputElement||d instanceof HTMLTextAreaElement)return;if(s.code==="Space"){s.preventDefault(),e.startRound();return}const x=/^Digit([1-9])$/.exec(s.code);if(x){const z=(R=e.getState().room)==null?void 0:R.availableGames[Number(x[1])-1];z&&e.selectGame(z.id)}};window.addEventListener("keydown",_);const Q=()=>{C&&V(e.getState())};document.addEventListener("fullscreenchange",Q);const N=new URLSearchParams(window.location.search).get("mode");let J=!1;const Y=e.subscribe(s=>{var R,z,j,A,M,F;if(G)return;O(eo(s)),o.hidden=!s.room||!n.hidden||C;const d=String(((R=s.game)==null?void 0:R.phase)??((j=(z=s.room)==null?void 0:z.currentRound)==null?void 0:j.phase)??""),x=d==="result"||d==="scoreboard"||d==="finished";if(o.textContent=x?"🛒 Bolt / Tovább":"📱 Kontroller",d!==k&&(k=d,(h||N==="solo")&&!C&&(x&&n.hidden?(m=!0,c(!0)):(d==="playing"||d==="countdown")&&m&&(m=!1,c(!1)))),N==="solo"&&!J&&((A=s.room)!=null&&A.code)&&((M=s.room)!=null&&M.selectedGameId)&&!Se(s.room)){J=!0;const H=s.room.availableGames.find(X=>{var ae;return X.id===((ae=s.room)==null?void 0:ae.selectedGameId)});(H==null?void 0:H.id)==="studenten-activity"&&e.sendGameHostAction(H.id,{type:"configure-lobby",mode:"solo"}),H!=null&&H.lobbyConfirmation&&!H.lobbyConfirmation.confirmed&&e.sendGameHostAction(H.id,{type:"confirm-lobby"}),c(!0)}u&&!n.hidden&&s.room&&!Se(s.room)&&(((F=s.room.players)==null?void 0:F.length)??0)>=1&&ut(s,s.room.language??s.preferredLanguage).enabled&&(u=!1,e.startRound()),C&&V(s)});return()=>{G=!0,Y(),window.removeEventListener("keydown",_),window.removeEventListener("opl:solo-input",r),window.removeEventListener("message",l),document.removeEventListener("fullscreenchange",Q),document.documentElement.removeAttribute(He),n.remove(),o.remove(),t.remove()}}function eo(e){return zt(e).kind==="shell"}function pt(e){return!!(e.fullscreenElement??e.webkitFullscreenElement)}async function to(e){const t=e.documentElement;if(typeof t.requestFullscreen=="function"){await t.requestFullscreen();return}typeof t.webkitRequestFullscreen=="function"&&await t.webkitRequestFullscreen()}async function no(e){if(typeof e.exitFullscreen=="function"){await e.exitFullscreen();return}typeof e.webkitExitFullscreen=="function"&&await e.webkitExitFullscreen()}function oo(e){const t=document,n=document.createElement("div");Le(n),ne(n,{position:"fixed",right:w.offset.edge,bottom:`calc(${w.offset.dockBottom} + 64px)`,zIndex:w.zIndex.dock,pointerEvents:"auto",display:"flex",flexDirection:"column",alignItems:"center",gap:"10px",justifyContent:"center"});const a=wt("Vollbild",`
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
  `);n.appendChild(a),document.body.appendChild(n);function r(){var y;const c=e.getState(),i=U(((y=c.room)==null?void 0:y.language)??c.preferredLanguage),b=pt(t);St(a,{active:b,label:b?`${i.exitFullscreen} (F)`:`${i.fullscreen} (F)`})}function l(){const c=document.documentElement.getAttribute(He)==="on";n.style.display=c?"none":"flex"}async function u(){try{if(pt(t)){await no(t);return}await to(t)}catch{r()}}function h(c){if(c.repeat)return;const i=c.target,b=i==null?void 0:i.tagName,y=b==="INPUT"||b==="TEXTAREA"||b==="SELECT"||(i==null?void 0:i.isContentEditable)===!0,v=c.key.toLowerCase();if(!y){if(v==="f"){c.preventDefault(),u();return}if(v==="g"){if(!e.getState().room)return;c.preventDefault(),e.returnToGameSelection();return}}}a.addEventListener("click",c=>{c.currentTarget.blur(),u()}),t.addEventListener("fullscreenchange",r),t.addEventListener("webkitfullscreenchange",r),window.addEventListener("keydown",h);const m=()=>{u()};window.addEventListener(Ue,m);const k=e.subscribe(()=>{r(),l()});return r(),l(),()=>{t.removeEventListener("fullscreenchange",r),t.removeEventListener("webkitfullscreenchange",r),window.removeEventListener("keydown",h),window.removeEventListener(Ue,m),k(),n.remove()}}function ao(){var k;if(typeof window>"u"||typeof document>"u"||typeof navigator>"u")return()=>{};const e=navigator;if(!((k=e.wakeLock)!=null&&k.request))return()=>{};let t=!0,n=null,o=!1;const a=()=>{n==null||n.removeEventListener("release",a),n=null,t&&document.visibilityState==="visible"&&window.setTimeout(()=>{l()},1e3)},r=()=>{if(!n)return;const c=n;n=null,c.removeEventListener("release",a),c.release().catch(()=>{})},l=async()=>{if(!(!t||document.visibilityState!=="visible"||n||o)){o=!0;try{const c=await e.wakeLock.request("screen");if(!t||document.visibilityState!=="visible"){c.release().catch(()=>{});return}n=c,n.addEventListener("release",a)}catch{n=null}finally{o=!1}}},u=()=>{document.visibilityState==="visible"&&l()},h=()=>{n||l()};l(),document.addEventListener("visibilitychange",u),window.addEventListener("pointerdown",h,{passive:!0}),window.addEventListener("touchstart",h,{passive:!0}),window.addEventListener("keydown",h),window.addEventListener("focus",h),window.addEventListener("pageshow",h);const m=window.setInterval(h,3e4);return()=>{t=!1,document.removeEventListener("visibilitychange",u),window.removeEventListener("pointerdown",h),window.removeEventListener("touchstart",h),window.removeEventListener("keydown",h),window.removeEventListener("focus",h),window.removeEventListener("pageshow",h),window.clearInterval(m),r()}}function ro(e){const t=document.createElement("div");t.setAttribute("role","status"),t.setAttribute("aria-live","polite"),t.style.cssText="position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:10000;padding:10px 20px;border-radius:999px;background:rgba(15,23,42,0.95);border:1px solid rgba(245,158,11,0.55);color:#fde68a;text-align:center;font:700 14px Inter,system-ui,sans-serif;box-shadow:0 12px 32px rgba(0,0,0,0.55);pointer-events:none",document.body.append(t);const n=e.subscribe(o=>{t.hidden=o.connected||!o.room,t.textContent=U(o.preferredLanguage).reconnectingToRoom});return()=>{n(),t.remove()}}const It="open-party-lab.host-sound-effects-volume",Je=1,Ht=new WeakSet,we=new Set;let qe=null;function Bt(e){return Number.isFinite(e)?Math.max(0,Math.min(1,e)):Je}function Vt(){if(typeof window>"u"||typeof window.localStorage>"u")return Je;const e=window.localStorage.getItem(It);return e===null?Je:Bt(Number(e))}function lo(e){Ht.add(e)}function so(){if(typeof AudioNode>"u"||qe)return;qe=AudioNode.prototype.connect;const e=qe,t=function(n,...o){const a=this.context;if(n!==a.destination||Ht.has(a)||typeof OfflineAudioContext<"u"&&a instanceof OfflineAudioContext)return Reflect.apply(e,this,[n,...o]);let r;for(const l of we)if(l.context===a){r=l.gain;break}return r||(r=a.createGain(),r.gain.value=Vt(),we.add({context:a,gain:r}),Reflect.apply(e,r,[a.destination]),a.addEventListener("statechange",()=>{if(a.state==="closed")for(const l of we)l.context===a&&we.delete(l)})),Reflect.apply(e,this,[r,...o]),n};AudioNode.prototype.connect=t}function io(e){const t=Bt(e);typeof window<"u"&&typeof window.localStorage<"u"&&window.localStorage.setItem(It,String(t));for(const n of we){if(n.context.state==="closed"){we.delete(n);continue}const o=n.context.currentTime;n.gain.gain.cancelScheduledValues(o),n.gain.gain.setTargetAtTime(t,o,.02)}return t}function qt(e){var n,o;const t=(n=e.room)==null?void 0:n.selectedGameId;return t?(o=e.room)==null?void 0:o.availableGames.find(a=>a.id===t):void 0}function co(e){var t;return rn((t=qt(e))==null?void 0:t.hostChrome)}const Ft="lobby",ot="default",mt=["pointerdown","keydown","touchstart"];function Qe(e,t){return{...e,bpm:t.bpm??110,rootMidi:t.rootMidi??52,masterGain:t.masterGain??.16}}const Be={calmFocus:{bars:64,legato:!0,leadPattern:[0,null,null,null,null,null,7,null,null,null,null,null,4,null,null,null,2,null,null,null,null,null,null,null,7,null,null,null,null,null,null,null,4,null,null,null,null,null,9,null,null,null,null,null,7,null,null,null,2,null,null,null,null,null,null,null,0,null,null,null,null,null,null,null],bassPattern:[0,null,null,null,null,null,null,null,7,null,null,null,null,null,null,null],padPattern:[0,null,null,null],barProgression:[0,0,5,5,9,9,5,7,0,0,5,5,9,7,5,0,9,9,5,5,0,0,7,7,5,5,0,9,5,7,0,0,0,5,9,7,5,0,5,7,9,5,0,0,5,9,7,7,5,0,9,9,7,5,0,5,9,7,5,0,5,7,0,0],kickPattern:[],snarePattern:[],hatPattern:[],leadWave:"sine",bassWave:"sine",padWave:"sine",padChordIntervals:[0,7,12,16],leadGain:.038,bassGain:.06,padGain:.1,drumGain:0,lowpassHz:1400},calmReveal:{bars:64,legato:!0,leadPattern:[4,null,null,null,7,null,null,null,12,null,null,null,null,null,7,null,9,null,null,null,null,null,7,null,4,null,null,null,null,null,null,null,7,null,null,null,12,null,null,null,14,null,null,null,12,null,null,null,7,null,null,null,null,null,4,null,0,null,null,null,null,null,null,null],bassPattern:[0,null,null,null,null,null,null,null,7,null,null,null,null,null,null,null],padPattern:[0,null,null,null],barProgression:[0,0,5,5,9,9,7,7,5,5,0,0,9,5,7,0,0,9,5,7,0,9,5,7,5,5,0,0,9,7,0,0,5,9,0,7,5,5,9,7,0,5,9,5,0,0,7,7,9,9,5,0,7,5,9,7,5,0,5,9,7,5,0,0],kickPattern:[.2,0,0,0,0,0,0,0,.12,0,0,0,0,0,0,0],snarePattern:[],hatPattern:[],leadWave:"triangle",bassWave:"sine",padWave:"sine",padChordIntervals:[0,7,12,16],leadGain:.035,bassGain:.055,padGain:.085,drumGain:.06,lowpassHz:1750},lobby:{leadPattern:[0,null,7,null,3,null,10,null,7,null,12,null,10,null,7,null],bassPattern:[0,null,null,null,-5,null,null,null,-2,null,null,null,-5,null,null,null],padPattern:[0,null,3,null],barProgression:[0,-5,-2,3],kickPattern:[1,0,0,0,.7,0,0,0,1,0,0,0,.7,0,0,0],snarePattern:[0,0,0,0,0,0,.7,0,0,0,0,0,0,0,.7,0],hatPattern:[.24,0,.18,0,.22,0,.18,0,.24,0,.18,0,.22,0,.18,0],leadWave:"triangle",bassWave:"sine",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.075,bassGain:.1,padGain:.08,drumGain:.16,lowpassHz:2200},battle:{leadPattern:[0,null,3,null,7,null,10,null,12,null,10,null,7,5,3,null],bassPattern:[0,null,0,null,-5,null,-5,null,-2,null,-2,null,-5,null,-5,null],padPattern:[0,null,-2,null],barProgression:[0,-5,-2,-7],kickPattern:[1,0,.45,0,.8,0,.32,0,1,0,.45,0,.8,0,.32,0],snarePattern:[0,0,0,.12,0,0,.7,0,0,0,0,.12,0,0,.78,0],hatPattern:[.18,.14,.18,.14,.2,.14,.18,.14,.18,.14,.18,.14,.2,.14,.18,.14],leadWave:"square",bassWave:"sawtooth",padWave:"triangle",padChordIntervals:[0,7,10],leadGain:.07,bassGain:.12,padGain:.065,drumGain:.18,lowpassHz:2400},frostfire:{leadPattern:[0,null,3,null,7,null,10,null,7,null,12,null,10,null,3,null],bassPattern:[0,null,null,null,-5,null,null,null,-2,null,null,null,-5,null,null,null],padPattern:[0,null,3,null],barProgression:[0,-5,-2,3],kickPattern:[.72,0,0,0,.42,0,0,0,.72,0,0,0,.42,0,0,0],snarePattern:[0,0,0,0,0,0,.34,0,0,0,0,0,0,0,.34,0],hatPattern:[.08,0,.06,0,.1,0,.06,0,.08,0,.06,0,.1,0,.06,0],leadWave:"triangle",bassWave:"sine",padWave:"sine",padChordIntervals:[0,3,7,12],leadGain:.075,bassGain:.12,padGain:.075,drumGain:.11,lowpassHz:1900},chase:{leadPattern:[0,3,7,10,12,10,7,3,0,3,7,10,12,15,10,7],bassPattern:[0,null,-5,null,0,null,-2,null,0,null,-5,null,0,null,-2,null],padPattern:[0,null,7,null],barProgression:[0,-2,-5,-2],kickPattern:[1,0,.5,0,.85,.3,.42,0,1,0,.5,0,.85,.3,.42,0],snarePattern:[0,0,0,.1,0,0,.76,0,0,0,0,.1,0,0,.76,0],hatPattern:[.22,.18,.22,.18,.22,.18,.22,.18,.22,.18,.22,.18,.22,.18,.22,.18],leadWave:"square",bassWave:"triangle",padWave:"sine",padChordIntervals:[0,5,12],leadGain:.075,bassGain:.115,padGain:.05,drumGain:.18,lowpassHz:2800},arcade:{leadPattern:[0,null,7,12,7,null,10,7,0,null,5,7,10,7,5,null],bassPattern:[0,null,null,0,-5,null,null,-5,-2,null,null,-2,-5,null,null,-5],padPattern:[0,7,5,7],barProgression:[0,-5,-2,0],kickPattern:[1,0,.35,0,.8,0,.35,0,1,0,.35,0,.8,0,.35,0],snarePattern:[0,0,0,0,0,0,.8,0,0,0,0,0,0,0,.8,0],hatPattern:[.24,.1,.2,.1,.24,.1,.2,.1,.24,.1,.2,.1,.24,.1,.2,.1],leadWave:"triangle",bassWave:"square",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.08,bassGain:.11,padGain:.05,drumGain:.18,lowpassHz:3e3},mystery:{leadPattern:[0,null,null,7,null,null,3,null,-2,null,null,5,null,null,3,null],bassPattern:[0,null,null,null,-7,null,null,null,-5,null,null,null,-7,null,null,null],padPattern:[0,null,-5,null],barProgression:[0,-7,-5,-2],kickPattern:[.75,0,0,0,.45,0,0,0,.75,0,0,0,.45,0,0,0],snarePattern:[0,0,0,.08,0,0,.5,0,0,0,0,.08,0,0,.55,0],hatPattern:[.1,0,.08,0,.1,0,.08,0,.1,0,.08,0,.1,0,.08,0],leadWave:"sine",bassWave:"triangle",padWave:"triangle",padChordIntervals:[0,6,12],leadGain:.06,bassGain:.095,padGain:.085,drumGain:.12,lowpassHz:1800},gentle:{leadPattern:[0,null,5,null,7,null,9,null,12,null,9,null,7,null,5,null],bassPattern:[0,null,null,null,-5,null,null,null,0,null,null,null,-2,null,null,null],padPattern:[0,null,5,null],barProgression:[0,-5,0,-2],kickPattern:[.55,0,0,0,.4,0,0,0,.55,0,0,0,.4,0,0,0],snarePattern:[0,0,0,.06,0,0,.35,0,0,0,0,.06,0,0,.35,0],hatPattern:[.08,0,.06,0,.08,0,.06,0,.08,0,.06,0,.08,0,.06,0],leadWave:"sine",bassWave:"sine",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.055,bassGain:.08,padGain:.085,drumGain:.1,lowpassHz:2e3},sports:{leadPattern:[0,7,null,10,12,10,null,7,0,7,null,10,12,15,12,10],bassPattern:[0,null,0,null,-5,null,-5,null,0,null,0,null,-2,null,-2,null],padPattern:[0,7,5,10],barProgression:[0,-5,0,-2],kickPattern:[1,0,.3,0,.9,0,.3,0,1,0,.3,0,.9,0,.3,0],snarePattern:[0,0,0,0,0,0,.82,0,0,0,0,0,0,0,.82,0],hatPattern:[.22,.14,.22,.14,.22,.14,.22,.14,.22,.14,.22,.14,.22,.14,.22,.14],leadWave:"square",bassWave:"sawtooth",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.08,bassGain:.12,padGain:.055,drumGain:.19,lowpassHz:3100},kitchen:{leadPattern:[0,null,4,null,7,null,9,null,12,null,9,null,7,null,4,null],bassPattern:[0,null,null,0,-5,null,null,-5,0,null,null,0,-2,null,null,-2],padPattern:[0,null,7,null],barProgression:[0,-5,0,-2],kickPattern:[.9,0,.28,0,.72,0,.28,0,.9,0,.28,0,.72,0,.28,0],snarePattern:[0,0,0,0,0,0,.72,0,0,0,0,0,0,0,.72,0],hatPattern:[.18,.08,.2,.08,.18,.08,.2,.08,.18,.08,.2,.08,.18,.08,.2,.08],leadWave:"triangle",bassWave:"triangle",padWave:"sine",padChordIntervals:[0,7,12],leadGain:.07,bassGain:.1,padGain:.055,drumGain:.16,lowpassHz:2700},western:{leadPattern:[0,null,7,null,10,null,7,null,0,null,5,null,7,null,3,null],bassPattern:[0,null,0,null,-5,null,-5,null,-2,null,-2,null,-5,null,-5,null],padPattern:[0,null,-2,null],barProgression:[0,-5,-2,-5],kickPattern:[.85,0,.22,0,.7,0,.22,0,.85,0,.22,0,.7,0,.22,0],snarePattern:[0,0,0,0,0,0,.65,0,0,0,0,0,0,0,.65,0],hatPattern:[.12,0,.1,0,.12,0,.1,0,.12,0,.1,0,.12,0,.1,0],leadWave:"triangle",bassWave:"sine",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.07,bassGain:.1,padGain:.055,drumGain:.14,lowpassHz:2100},sugarCountry:{bars:16,leadPattern:[0,null,7,12,null,10,7,null,5,null,7,10,null,7,3,null],bassPattern:[0,null,0,null,-5,null,-5,null,-2,null,-2,null,-5,null,-5,null],padPattern:[0,null,7,null],barProgression:[0,-5,-2,-5,3,-2,-5,0],kickPattern:[.82,0,.18,0,.68,0,.16,0,.82,0,.18,0,.68,0,.16,0],snarePattern:[0,0,0,0,0,0,.62,0,0,0,0,0,0,0,.66,0],hatPattern:[.1,0,.08,0,.12,0,.08,0,.1,0,.08,0,.12,0,.08,0],leadWave:"triangle",bassWave:"sine",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.075,bassGain:.095,padGain:.045,drumGain:.13,lowpassHz:2450},strategy:{leadPattern:[0,null,3,null,7,null,12,null,10,null,7,null,5,null,3,null],bassPattern:[0,null,null,null,-5,null,null,null,-2,null,null,null,-5,null,null,null],padPattern:[0,null,-2,null],barProgression:[0,-5,-2,-5],kickPattern:[.72,0,.16,0,.6,0,.16,0,.72,0,.16,0,.6,0,.16,0],snarePattern:[0,0,0,.05,0,0,.48,0,0,0,0,.05,0,0,.48,0],hatPattern:[.1,0,.08,0,.1,0,.08,0,.1,0,.08,0,.1,0,.08,0],leadWave:"triangle",bassWave:"triangle",padWave:"sine",padChordIntervals:[0,7,10],leadGain:.06,bassGain:.1,padGain:.08,drumGain:.13,lowpassHz:2e3}},ht={[Ft]:Qe(Be.lobby,{bpm:84,rootMidi:52,masterGain:.12}),[ot]:Qe(Be.lobby,{bpm:96,rootMidi:50,masterGain:.12})},Ze=new Map;function uo(e){return Be[e]??Be.lobby}function Ye(e){var h,m;const t=qt(e),n=(h=e.game)==null?void 0:h.state,o=n&&typeof n=="object"&&"stage"in n&&typeof n.stage=="string"?n.stage:void 0,a=ln(t==null?void 0:t.audio,(m=e.room)==null?void 0:m.selectedGameSettings,o);if(!t||!a)return null;const r=`${t.id}:${a.profile}:${a.bpm??""}:${a.rootMidi??""}:${a.masterGain??""}:${a.crossfadeSeconds??""}`,l=Ze.get(r);if(l)return{id:r,profile:l};const u=Qe(uo(a.profile),{bpm:a.bpm??100,rootMidi:a.rootMidi??50,masterGain:a.masterGain??.14});return u.crossfadeSeconds=a.crossfadeSeconds,Ze.set(r,u),{id:r,profile:u}}function gt(e){return ht[e]??Ze.get(e)??ht[ot]}function ft(e){var t,n;return(t=e.room)!=null&&t.selectedGameId?((n=Ye(e))==null?void 0:n.id)??ot:Ft}function Fe(e){return 440*Math.pow(2,(e-69)/12)}function po(e,t=.18){const n=e.createBuffer(1,Math.max(1,Math.ceil(e.sampleRate*t)),e.sampleRate),o=n.getChannelData(0);for(let a=0;a<o.length;a+=1)o[a]=Math.random()*2-1;return n}function Ne(e,t,n){const o=e.createOscillator(),a=e.createBiquadFilter(),r=e.createStereoPanner(),l=e.createGain(),u=n.attack??.01,h=n.release??.08,m=Math.max(n.time+u,n.time+n.duration-h);o.type=n.wave,o.frequency.setValueAtTime(n.frequency,n.time),a.type="lowpass",a.frequency.setValueAtTime(n.lowpassHz,n.time),r.pan.setValueAtTime(n.pan??0,n.time),l.gain.setValueAtTime(1e-4,n.time),l.gain.linearRampToValueAtTime(n.gain,n.time+u),l.gain.setValueAtTime(n.gain,m),l.gain.exponentialRampToValueAtTime(1e-4,n.time+n.duration),o.connect(a),a.connect(r),r.connect(l),l.connect(t),o.start(n.time),o.stop(n.time+n.duration+.05)}function mo(e,t,n,o){const a=e.createOscillator(),r=e.createGain();a.type="sine",a.frequency.setValueAtTime(150,n),a.frequency.exponentialRampToValueAtTime(42,n+.12),r.gain.setValueAtTime(Math.max(.001,o),n),r.gain.exponentialRampToValueAtTime(1e-4,n+.18),a.connect(r),r.connect(t),a.start(n),a.stop(n+.2)}function Oe(e,t,n,o){const a=e.createBufferSource(),r=e.createBiquadFilter(),l=e.createStereoPanner(),u=e.createGain();a.buffer=n,r.type="highpass",r.frequency.setValueAtTime(o.highpassHz,o.time),l.pan.setValueAtTime(o.pan??0,o.time),u.gain.setValueAtTime(Math.max(1e-4,o.gain),o.time),u.gain.exponentialRampToValueAtTime(1e-4,o.time+o.duration),a.connect(r),r.connect(l),l.connect(u),u.connect(t),a.start(o.time),a.stop(o.time+o.duration+.02)}async function ho(e){const t=e.bars??8,n=4,o=4,a=n*o,r=t*n*o,l=60/e.bpm/o,u=60/e.bpm,h=l*r,m=44100,k=e.legato?3:0,c=new OfflineAudioContext(2,Math.max(1,Math.ceil((h+k)*m)),m),i=c.createGain(),b=c.createBiquadFilter(),y=c.createDynamicsCompressor(),v=po(c);i.gain.value=e.masterGain,b.type="lowpass",b.frequency.value=e.lowpassHz,y.threshold.value=-18,y.knee.value=14,y.ratio.value=3.2,y.attack.value=.01,y.release.value=.18,i.connect(b),b.connect(y),y.connect(c.destination);for(let E=0;E<t;E+=1){const C=e.barProgression[E%e.barProgression.length]??0,G=E>=t/2;for(let I=0;I<e.padPattern.length;I+=1){const V=e.padPattern[I];if(V==null)continue;const O=(E*n+I)*u;for(const _ of e.padChordIntervals)Ne(c,i,{time:O,duration:u*(e.legato?4.4:G?2.15:1.9),frequency:Fe(e.rootMidi+C+V+_),wave:e.padWave,gain:e.padGain/Math.max(1,e.padChordIntervals.length)*(G?1.08:1),lowpassHz:Math.max(700,e.lowpassHz-900),pan:(_-6)/16,attack:e.legato?.5:.08,release:e.legato?.8:G?.34:.28})}}for(let E=0;E<r;E+=1){const C=E*l,G=E%a,I=Math.floor(E/a),V=e.barProgression[I%e.barProgression.length]??0,O=I>=t/2,_=I===t-1,Q=e.bassPattern[G],N=e.leadPattern[E%e.leadPattern.length],J=e.kickPattern[G]??0,Y=e.snarePattern[G]??0,s=e.hatPattern[G]??0;if(Q!=null){const d=G===0?1.12:1;Ne(c,i,{time:C,duration:l*(e.legato?7:2.6),frequency:Fe(e.rootMidi-12+V+Q),wave:e.bassWave,gain:e.bassGain*d,lowpassHz:Math.max(420,e.lowpassHz-1150),pan:-.08,attack:.01,release:.12})}if(N!=null){const d=!e.legato&&O&&G%8===0?12:0,x=O&&G>=8?1.08:1;Ne(c,i,{time:C,duration:l*(e.legato?5:O&&G>=12?2.3:1.8),frequency:Fe(e.rootMidi+12+V+N+d),wave:e.leadWave,gain:e.leadGain*x,lowpassHz:Math.max(1e3,e.lowpassHz+900),pan:(G+I)%2===0?-.12:.12,attack:e.legato?.035:.008,release:e.legato?.45:.1})}J>0&&mo(c,i,C,e.drumGain*J*(O?1.04:1)),Y>0&&Oe(c,i,v,{time:C,gain:e.drumGain*Y*.7*(O?1.05:1),duration:.13,highpassHz:1600,pan:.06}),s>0&&Oe(c,i,v,{time:C,gain:e.drumGain*s*.34,duration:.05,highpassHz:4800,pan:-.08}),!e.legato&&_&&G>=12&&G%2===1&&Oe(c,i,v,{time:C,gain:e.drumGain*.05,duration:.04,highpassHz:5400,pan:.08})}const g=await c.startRendering();if(!k)return g;const L=Math.ceil(h*m),S=c.createBuffer(2,L,m);for(let E=0;E<2;E++){const C=g.getChannelData(E),G=S.getChannelData(E);G.set(C.subarray(0,L));for(let I=L;I<C.length;I++)G[I-L]+=C[I]}return S}class go{constructor(t){B(this,"bufferCache",new Map);B(this,"unsubscribe");B(this,"visibilityHandler",()=>{var t,n;if(document.hidden){(t=this.audioContext)==null||t.suspend();return}this.unlocked&&((n=this.audioContext)==null||n.resume(),this.syncTrack())});B(this,"audioContext",null);B(this,"masterGain",null);B(this,"currentSource",null);B(this,"currentTrackGain",null);B(this,"currentTrackId",null);B(this,"desiredTrackId");B(this,"unlocked",!1);B(this,"disposed",!1);B(this,"unlockCleanup",null);this.client=t,Ye(t.getState()),this.desiredTrackId=ft(t.getState()),this.unsubscribe=t.subscribe(n=>{Ye(n),this.desiredTrackId=ft(n),this.syncTrack()}),this.unlockCleanup=this.installUnlockListeners(),document.addEventListener("visibilitychange",this.visibilityHandler)}dispose(){var t,n,o,a;this.disposed=!0,this.unsubscribe(),(t=this.unlockCleanup)==null||t.call(this),this.unlockCleanup=null,document.removeEventListener("visibilitychange",this.visibilityHandler),this.currentTrackGain&&this.audioContext&&(this.currentTrackGain.gain.cancelScheduledValues(this.audioContext.currentTime),this.currentTrackGain.gain.setTargetAtTime(1e-4,this.audioContext.currentTime,.05)),(n=this.currentSource)==null||n.stop(),this.currentSource=null,this.currentTrackGain=null,(o=this.masterGain)==null||o.disconnect(),this.masterGain=null,(a=this.audioContext)==null||a.close(),this.audioContext=null}installUnlockListeners(){const t=()=>{this.unlockAudio()};for(const n of mt)window.addEventListener(n,t,{passive:!0});return()=>{for(const n of mt)window.removeEventListener(n,t)}}async unlockAudio(){var n;if(this.disposed||this.unlocked)return;await this.ensureAudioContext().resume(),this.unlocked=!0,(n=this.unlockCleanup)==null||n.call(this),this.unlockCleanup=null,await this.syncTrack()}ensureAudioContext(){return this.audioContext&&this.masterGain?this.audioContext:(this.audioContext=new AudioContext,lo(this.audioContext),this.masterGain=this.audioContext.createGain(),this.masterGain.gain.value=Kt(),this.masterGain.connect(this.audioContext.destination),this.audioContext)}applyVolume(t){if(!this.masterGain||!this.audioContext)return;const n=this.audioContext.currentTime;this.masterGain.gain.cancelScheduledValues(n),this.masterGain.gain.setTargetAtTime(t,n,.02)}async syncTrack(){if(!this.unlocked||this.disposed)return;const t=this.ensureAudioContext();if(document.hidden||this.currentTrackId===this.desiredTrackId&&this.currentSource)return;const n=this.desiredTrackId,o=await this.getTrackBuffer(n);if(this.disposed||!this.unlocked||document.hidden||n!==this.desiredTrackId||this.currentTrackId===n&&this.currentSource)return;const a=t.createGain(),r=t.createBufferSource(),l=t.currentTime+.03,u=this.currentSource,h=this.currentTrackGain,m=Math.min(8,Math.max(.1,gt(n).crossfadeSeconds??.45));r.buffer=o,r.loop=!0,a.gain.setValueAtTime(1e-4,t.currentTime),a.gain.linearRampToValueAtTime(1,l+m),r.connect(a),a.connect(this.masterGain),r.onended=()=>{r.disconnect(),a.disconnect()},r.start(l),h&&(h.gain.cancelScheduledValues(t.currentTime),h.gain.setValueAtTime(Math.max(1e-4,h.gain.value||1e-4),t.currentTime),h.gain.linearRampToValueAtTime(1e-4,l+m)),u&&u.stop(l+m+.05),this.currentSource=r,this.currentTrackGain=a,this.currentTrackId=n}getTrackBuffer(t){const n=this.bufferCache.get(t);if(n)return n;const o=gt(t),a=ho(o);return this.bufferCache.set(t,a),a}}const Nt="open-party-lab.host-music-volume",Xe=.6;let Ce=null;function Ot(e){return Number.isFinite(e)?Math.max(0,Math.min(1,e)):Xe}function Kt(){if(typeof window>"u"||typeof window.localStorage>"u")return Xe;const e=window.localStorage.getItem(Nt);return e===null?Xe:Ot(Number(e))}function fo(e){const t=Ot(e);return typeof window<"u"&&typeof window.localStorage<"u"&&window.localStorage.setItem(Nt,String(t)),Ce==null||Ce.applyVolume(t),t}function bo(e){if(typeof window>"u"||typeof document>"u")return()=>{};const t=new go(e);return Ce=t,()=>{Ce===t&&(Ce=null),t.dispose()}}const yo={boot:"BootScene"};function vo(e,t){var h;const n=new yn(e,"host-router","host-router");let o=null,a=null,r=null;const l=document.createElement("div");l.dataset.hostGameSurface="",Object.assign(l.style,{position:"fixed",inset:"0",display:"none",overflow:"hidden"}),(h=document.getElementById("app"))==null||h.appendChild(l);const u=t.subscribe(m=>{var v,g,L,S,E;const k=performance.now(),c=zt(m),i=c.kind==="game"&&!c.game.mountDom?c.game.sceneKey??null:c.kind==="boot"?yo.boot:null,b=c.kind==="game"&&c.game.mountDom?c.game:null,y=i!==o;(b==null?void 0:b.id)!==a&&(r==null||r(),r=null,l.replaceChildren(),a=(b==null?void 0:b.id)??null,b!=null&&b.mountDom&&(r=b.mountDom(l,t))),l.style.display=b?"block":"none";for(const C of e.scene.getScenes(!0))C.scene.key!==i&&e.scene.stop(C.scene.key);i&&!e.scene.isActive(i)&&e.scene.start(i),o=i,e.canvas.style.visibility=i?"visible":"hidden",n.sample({timingsMs:{route:performance.now()-k},counters:{activeScenes:e.scene.getScenes(!0).length,players:((v=m.room)==null?void 0:v.players.length)??0},tags:{roomCode:((g=m.room)==null?void 0:g.code)??null,gameId:((L=m.room)==null?void 0:L.selectedGameId)??null,phase:((S=m.game)==null?void 0:S.phase)??((E=m.room)==null?void 0:E.lifecycle)??null,sceneKey:b?`dom:${b.id}`:i??"shell"},flags:{sceneChanged:y}})});return()=>{n.clear(),u(),r==null||r(),l.remove()}}const xo={connected:!1,room:null,game:null,scoreboard:null,error:null,preferredLanguage:Tn(),preferredLobbyScreen:null,sceneOverride:null};function ko(e,t){return!e||e.currentRound?t==="catalog"?"catalog":null:"catalog"}var bt;class wo{constructor(t,n=null){B(this,"listeners",new Set);B(this,"socket");B(this,"state",xo);B(this,"roomRequested",!1);B(this,"autoGameApplied",!1);B(this,"submittedRoundKeys",new Set);B(this,"requestedGameId",typeof window<"u"&&((bt=new URLSearchParams(window.location.search).get("game"))==null?void 0:bt.trim())||null);B(this,"listenersBound",!1);B(this,"notifyScheduled",!1);B(this,"serverClock",new sn);B(this,"stopClockSync");B(this,"themeChanged",!1);this.serverUrl=t,this.requestedRoomCode=n,this.socket=bn(t,{path:"/opl/socket.io",autoConnect:!1,timeout:5e3,reconnection:!0,reconnectionAttempts:1/0,reconnectionDelay:500,reconnectionDelayMax:3e3,transports:["websocket","polling"],tryAllTransports:!0})}connect(){if(this.listenersBound){this.socket.connect();return}this.listenersBound=!0,typeof document<"u"&&(document.documentElement.lang=this.state.preferredLanguage),this.socket.on("server:hello",({serverTime:n})=>{this.serverClock.initialize(n)}),this.socket.on("connect",()=>{var n;(n=this.stopClockSync)==null||n.call(this),this.stopClockSync=dn(this.serverClock,o=>{this.socket.timeout(3e3).emit("server:time",{},(a,r)=>{a||o(r)})}),this.updateState({connected:!1,error:null}),this.requestHostRoom()}),this.socket.on("disconnect",n=>{var o;(o=this.stopClockSync)==null||o.call(this),this.roomRequested=!1,this.updateState({connected:!1}),n==="io server disconnect"&&this.socket.connect()}),this.socket.on("connect_error",n=>{this.updateState({connected:!1,error:`${U(this.state.preferredLanguage).connectionFailed}: ${n.message}`})}),this.socket.on("room:state",({room:n})=>{je(n.language),this.themeChanged=lt(n.theme)||this.themeChanged,this.updateState({room:n,preferredLanguage:n.language,game:n.currentRound?this.state.game:null,preferredLobbyScreen:ko(n,this.state.preferredLobbyScreen),sceneOverride:n&&!Se(n)?this.state.sceneOverride:null}),!this.autoGameApplied&&!n.selectedGameId&&this.tryAutoSelectGame(n)}),this.socket.on("game:state",({game:n})=>{this.updateState({game:n}),this.maybeSubmitPartyBoxLeaderboard(n)}),this.socket.on("game:patch",n=>{const o=So(this.state.game,n);o&&this.updateState({game:o})}),this.socket.on("scoreboard:state",n=>{this.updateState({scoreboard:n})}),this.socket.on("room:error",({message:n})=>{this.updateState({error:n})}),this.socket.on("room:closed",({message:n})=>{this.requestedRoomCode=null,this.autoGameApplied=!1,this.updateState({room:null,game:null,scoreboard:null,error:n}),this.socket.connected&&setTimeout(()=>this.requestHostRoom(),600)});const t=()=>{document.visibilityState==="visible"&&!this.socket.connected&&this.socket.connect()};window.addEventListener("online",t),document.addEventListener("visibilitychange",t),this.socket.connect()}subscribe(t){return this.listeners.add(t),t(this.state),()=>this.listeners.delete(t)}getState(){return this.state}consumeThemeChange(){const t=this.themeChanged;return this.themeChanged=!1,t}setTheme(t){var o;const n=(o=this.state.room)==null?void 0:o.code;n&&this.socket.emit("room:set-theme",{roomCode:n,theme:t},a=>{if(!a.ok){this.updateState({error:a.error});return}lt(a.data.room.theme),this.themeChanged=!0,this.updateState({room:a.data.room,error:null})})}selectGame(t){var o;const n=(o=this.state.room)==null?void 0:o.code;n&&(this.updateState({sceneOverride:null,preferredLobbyScreen:"catalog",error:null}),this.socket.emit("game:select",{roomCode:n,gameId:t}))}sendGameHostAction(t,n){var a;const o=(a=this.state.room)==null?void 0:a.code;o&&this.socket.emit("game:host-action",{roomCode:o,gameId:t,action:n})}addBots(t={}){var o;const n=(o=this.state.room)==null?void 0:o.code;n&&this.socket.emit("room:add-bots",{roomCode:n,...t},a=>{a!=null&&a.ok&&this.updateState({room:a.data.room,error:null})})}clearBots(){var n;const t=(n=this.state.room)==null?void 0:n.code;t&&this.socket.emit("room:clear-bots",{roomCode:t},o=>{o!=null&&o.ok&&this.updateState({room:o.data.room,error:null})})}shuffleTeams(){var n;const t=(n=this.state.room)==null?void 0:n.code;t&&this.socket.emit("room:shuffle-teams",{roomCode:t},o=>{o!=null&&o.ok&&this.updateState({room:o.data.room,error:null})})}maybeSubmitPartyBoxLeaderboard(t){if(t.phase!=="finished"&&t.phase!=="result"&&t.phase!=="scoreboard")return;const n=this.state.room;if(!n)return;const o=`${n.code}:${t.gameId}:${t.roundNumber}`;if(this.submittedRoundKeys.has(o))return;this.submittedRoundKeys.add(o);const a=n.players.filter(l=>!l.id.startsWith("bot_"));if(a.length===0)return;const r=Math.max(...n.players.map(l=>l.score??0),0);for(const l of a){const u=Math.max(0,Math.round(l.score??0)),h=u>0&&u>=r;fetch(`/api/game-leaderboard/${encodeURIComponent(`opl_${t.gameId}`)}/submit`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:l.name,score:u,won:h})}).catch(()=>{})}}setLanguage(t){var o;je(t),this.updateState({preferredLanguage:t});const n=(o=this.state.room)==null?void 0:o.code;n&&this.socket.emit("room:set-language",{roomCode:n,language:t},a=>{if(!a.ok){this.updateState({error:a.error});return}je(a.data.room.language),this.updateState({room:a.data.room,preferredLanguage:a.data.room.language,error:null})})}resolveHostControl(t,n){var a;const o=(a=this.state.room)==null?void 0:a.code;o&&this.socket.emit("host-control:resolve",{roomCode:o,playerId:t,grant:n},r=>{if(!r.ok){this.updateState({error:r.error});return}this.updateState({room:r.data.room,error:null})})}reclaimHostControl(){var n;const t=(n=this.state.room)==null?void 0:n.code;t&&this.socket.emit("host-control:release",{roomCode:t},o=>{if(!o.ok){this.updateState({error:o.error});return}this.updateState({room:o.data.room,error:null})})}getServerTime(){return this.serverClock.now()}async extendRoomLifetime(){var o,a;const t=(o=this.state.room)==null?void 0:o.code,n=U(((a=this.state.room)==null?void 0:a.language)??this.state.preferredLanguage);return!t||!this.socket.connected?n.tryAgainOffline:new Promise(r=>{this.socket.timeout(8e3).emit("room:extend-lifetime",{roomCode:t},(l,u)=>{if(l){r(n.tryAgainTimeout);return}if(!u.ok){r(u.error);return}this.updateState({room:u.data.room,error:null}),r(null)})})}kickPlayer(t){var o;const n=(o=this.state.room)==null?void 0:o.code;n&&this.socket.emit("player:kick",{roomCode:n,playerId:t},a=>{if(!a.ok){this.updateState({error:a.error});return}this.updateState({room:a.data.room,error:null})})}startRound(){const t=this.state.room,n=t==null?void 0:t.code;if(!n)return;const o=this.getSelectedGame();if((o==null?void 0:o.roundCompletionMode)==="wait_for_ready"){this.updateState({sceneOverride:null});return}this.updateState({sceneOverride:null}),this.socket.emit("round:start",{roomCode:n})}async savePerfLog(t){try{const n=await fetch(new URL("/debug/perf-log",this.serverUrl),{method:"POST",headers:{"content-type":"application/json; charset=utf-8"},body:JSON.stringify(t)}),o=await n.json();return n.ok?{ok:!0,file:o.file}:{ok:!1,error:o.error??`HTTP ${n.status}`}}catch(n){return{ok:!1,error:n instanceof Error?n.message:"Unbekannter Fehler"}}}returnToGameSelection(){const t=this.state.room;if(!t)return;const n=(o=t)=>{this.socket.emit("game:select",{roomCode:o.code,gameId:null}),this.updateState({room:{...o,selectedGameId:null,currentRound:null},game:null,sceneOverride:"catalog",preferredLobbyScreen:"catalog",error:null})};if(t.currentRound&&t.currentRound.phase!=="finished"){this.socket.emit("round:abort",{roomCode:t.code},o=>{if(!o.ok){this.updateState({error:o.error});return}n(o.data.room)});return}n()}updateState(t){this.state={...this.state,...t},t.preferredLanguage&&typeof document<"u"&&(document.documentElement.lang=t.preferredLanguage),this.scheduleNotifyListeners()}scheduleNotifyListeners(){if(this.notifyScheduled)return;this.notifyScheduled=!0;const t=()=>{this.notifyScheduled=!1;for(const n of this.listeners)n(this.state)};if(typeof window<"u"&&typeof window.requestAnimationFrame=="function"){window.requestAnimationFrame(t);return}setTimeout(t,0)}requestHostRoom(){var o;if(this.roomRequested)return;this.roomRequested=!0;const t=this.socket.id,n=((o=this.state.room)==null?void 0:o.code)??this.requestedRoomCode??void 0;this.socket.timeout(8e3).emit("room:create",{hostName:"PartyBox",language:this.state.preferredLanguage,roomCode:n},(a,r)=>{if(this.socket.id===t){if(this.roomRequested=!1,a){this.socket.connected&&setTimeout(()=>this.requestHostRoom(),2e3);return}if(!r.ok){if(this.requestedRoomCode&&!this.state.room){this.requestedRoomCode=null,setTimeout(()=>this.requestHostRoom(),100);return}this.updateState({error:r.error});return}if(je(r.data.room.language),typeof window<"u"){const l=new URLSearchParams(window.location.search);l.set("room",r.data.room.code);const u=window.location.pathname.startsWith("/opl")?"/opl/host":"/host";window.history.replaceState(null,"",`${u}?${l.toString()}`)}this.updateState({connected:!0,room:r.data.room,preferredLanguage:r.data.room.language,error:null}),this.tryAutoSelectGame(r.data.room)}})}tryAutoSelectGame(t){this.autoGameApplied||t.selectedGameId||!this.requestedGameId||t.availableGames.some(n=>n.id===this.requestedGameId)&&(this.autoGameApplied=!0,this.selectGame(this.requestedGameId))}getSelectedGame(){const t=this.state.room;if(t!=null&&t.selectedGameId)return t.availableGames.find(n=>n.id===t.selectedGameId)}}function So(e,t){var a;if(!e||t.replace||t.gameId!==e.gameId||t.roundNumber!==e.roundNumber||t.phase!==e.phase)return null;const n=(a=Rt[t.gameId])==null?void 0:a.applyHostPatch;if(!n)return null;const o=n(e.state,t.patch);return o==null?null:{...e,updatedAt:t.updatedAt,message:t.message,state:o}}function Co(e){return!e.room}function Lo(e){const t=document.createElement("aside");Le(t),ne(t,{position:"fixed",top:w.offset.edge,left:w.offset.edge,zIndex:w.zIndex.join,maxWidth:"min(320px, calc(100vw - 24px))",pointerEvents:"auto",display:"grid",gap:"10px"});let n=!1;const o=document.createElement("button");o.type="button",o.title="Handy-Controller anzeigen",o.setAttribute("aria-label","Handy-Controller anzeigen"),o.innerHTML=`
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
  `,ne(o,{display:"none",justifySelf:"start",width:"44px",height:"44px",padding:"0",border:w.border.subtle,borderRadius:w.radius.pill,background:"var(--surface)",boxShadow:w.shadow.dock,color:"var(--accent-strong)",fontFamily:"var(--font-display)",fontSize:"16px",cursor:"pointer",placeItems:"center",touchAction:"manipulation"}),t.appendChild(o);const a=ze("paper");t.appendChild(a);const r=document.createElement("div");r.style.display="flex",r.style.alignItems="center",r.style.justifyContent="space-between",r.style.gap="12px",a.appendChild(r);const l=document.createElement("strong");l.textContent="Handy-Controller",l.style.fontSize="20px",r.appendChild(l);const u=be("Verstecken");u.style.background="var(--surface-muted)",r.appendChild(u);const h=document.createElement("p");h.style.margin="0",h.style.fontSize="14px",h.style.lineHeight="1.4",a.appendChild(h);const m=We("paper");m.style.fontSize="34px",m.style.fontWeight="900",m.style.letterSpacing="0.18em",m.style.textAlign="center",m.style.padding="8px 10px",a.appendChild(m);const k=document.createElement("canvas");k.style.width="100%",k.style.height="auto",k.style.borderRadius=w.radius.section,k.style.background=Re.light.color.surfaceRaised,k.style.border=w.border.subtle,k.style.padding="10px",a.appendChild(k);const c=document.createElement("a");c.target="_blank",c.rel="noreferrer",c.style.fontSize="12px",c.style.lineHeight="1.4",c.style.color="var(--accent-strong)",c.style.wordBreak="break-all",a.appendChild(c);const i=document.createElement("small");i.textContent="Am Handy immer den angezeigten Controller-Link oder QR-Code verwenden.",i.style.color="var(--muted)",i.style.lineHeight="1.4",a.appendChild(i);function b(v){t.style.display=v?"grid":"none",t.style.pointerEvents=v?"auto":"none",t.style.left=n?"":w.offset.edge,t.style.right=n?w.offset.edge:"",t.style.justifyItems=n?"end":"stretch",o.style.display=v&&n?"grid":"none",a.style.display=v&&!n?"grid":"none"}o.addEventListener("click",()=>{n=!1,b(!0)}),u.addEventListener("click",()=>{n=!0,b(!0)}),document.body.appendChild(t);const y=e.subscribe(v=>{const g=v.room,L=Co(v),S=U((g==null?void 0:g.language)??v.preferredLanguage);if(o.title=S.showPhoneController,o.setAttribute("aria-label",S.showPhoneController),l.textContent=S.phoneController,u.textContent=S.hide,i.textContent=S.hostPageHint,b(L),!g){h.textContent=v.connected?S.hostCreatingRoom:S.hostConnecting,m.textContent="----",k.style.display="none",c.style.display="none",i.style.display="none",c.textContent="",c.removeAttribute("href");const E=k.getContext("2d");E==null||E.clearRect(0,0,k.width,k.height);return}m.style.display=co(v).roomCode?"block":"none",L&&(h.textContent=S.scanQr,m.textContent=g.code,k.style.display="block",c.style.display="block",i.style.display="block",c.textContent=g.joinUrl,c.href=g.joinUrl,tt.toCanvas(k,g.joinUrl,{margin:1,width:176,color:{dark:Re.light.color.text,light:Re.light.color.surfaceRaised}}))});return()=>{y(),t.remove()}}function Eo(e){const t=document.createElement("div");ne(t,{position:"fixed",top:w.offset.edge,left:"50%",transform:"translateX(-50%)",zIndex:w.zIndex.controls,display:"none",width:"min(460px, calc(100vw - 32px))",pointerEvents:"auto"});const n=ze("paper");n.style.gap="10px",t.appendChild(n);const o=document.createElement("strong");o.style.fontFamily="var(--font-display)",o.style.fontSize="20px",n.appendChild(o);const a=document.createElement("p");a.style.margin="0",a.style.fontSize="15px",a.style.lineHeight="1.4",n.appendChild(a);const r=document.createElement("small");r.style.color="var(--muted)",r.style.lineHeight="1.4",n.appendChild(r);const l=document.createElement("div");l.style.display="flex",l.style.gap="8px",l.style.flexWrap="wrap",n.appendChild(l);const u=be("","accent"),h=be("","neutral");l.append(u,h);let m=null;u.addEventListener("click",()=>{m&&e.resolveHostControl(m,!0)}),h.addEventListener("click",()=>{m&&e.resolveHostControl(m,!1)}),document.body.appendChild(t);const k=e.subscribe(c=>{var v,g,L;const i=U(((v=c.room)==null?void 0:v.language)??c.preferredLanguage),b=((g=c.room)==null?void 0:g.hostControl.pendingRequest)??null,y=((L=c.room)==null?void 0:L.pausedBy)??null;if(m=(b==null?void 0:b.playerId)??null,b){t.style.display="block",l.style.display="flex",o.textContent=i.hostControlRequestTitle,a.textContent=i.hostControlRequestBody(b.playerName),r.textContent=i.hostControlRequestHint,u.textContent=i.hostControlAllow,h.textContent=i.hostControlDeny;return}if(y){t.style.display="block",l.style.display="none",o.textContent=i.roundPausedTitle,a.textContent=y.playerName?i.roundPausedByPlayer(y.playerName):i.roundPausedByScreen,r.textContent=i.roundPausedHint;return}t.style.display="none"});return()=>{k(),t.remove()}}function To(e){const t=document.createElement("aside");t.className="opl-room-expiry",t.setAttribute("aria-live","polite"),Le(t),ne(t,{position:"fixed",top:"18px",left:"50%",transform:"translateX(-50%)",zIndex:w.zIndex.controls,width:"min(480px, calc(100vw - 36px))"});const n=ze("paper"),o=document.createElement("strong"),a=document.createElement("div"),r=document.createElement("div");r.setAttribute("role","status"),r.style.color="var(--danger)";const l=be("","accent");n.append(o,a,r,l),t.append(n),document.body.append(t);let u=!1,h=null,m=0,k,c=!1;const i=()=>{var C,G,I,V;const v=e.getState();k!==((C=v.room)==null?void 0:C.code)&&(k=(G=v.room)==null?void 0:G.code,h=null,m=0);const g=U(((I=v.room)==null?void 0:I.language)??v.preferredLanguage),L=(((V=v.room)==null?void 0:V.expiresAt)??0)-e.getServerTime(),S=Date.now()<m;t.hidden=!v.room||v.room.expiresAt===null||!S&&!u&&(L<=0||L>Ln),o.textContent=S?g.roomExpiryExtended:g.roomExpiryTitle;const E=Math.max(0,Math.ceil(L/1e3));a.textContent=g.roomExpiryCountdown(`${Math.floor(E/60)}:${String(E%60).padStart(2,"0")}`),a.hidden=S,l.hidden=S,l.disabled=u||!v.connected,l.textContent=u?g.roomExpiryExtending:g.roomExpiryExtend,r.textContent=h??(v.connected?"":g.connectionMissing),r.hidden=!r.textContent};l.addEventListener("click",async()=>{var L;if(u)return;u=!0,h=null,i();const v=k,g=await e.extendRoomLifetime();c||(u=!1,v===((L=e.getState().room)==null?void 0:L.code)&&(h=g,g||(m=Date.now()+5e3)),i())});const b=e.subscribe(i),y=window.setInterval(i,1e3);return()=>{c=!0,b(),window.clearInterval(y),t.remove()}}const Dt="open-party-lab.host-fps",Te="open-party-lab.host-controls-open",Po=[30,60];function Ve(){return typeof window<"u"&&typeof window.localStorage<"u"}function Ro(e,t){if(!Ve())return t;const n=Number(window.localStorage.getItem(e));return Number.isFinite(n)?n:t}function zo(e,t){Ve()&&window.localStorage.setItem(e,String(t))}function Ao(e,t){if(!Ve())return t;const n=window.localStorage.getItem(e);return n===null?t:n==="1"}function Ie(e,t){Ve()&&window.localStorage.setItem(e,t?"1":"0")}function Mo(e){return e>=60?60:30}function Wt(){return Mo(Ro(Dt,30))}function _t(e){return e===60?{fpsLimit:0,targetFps:60,hasFpsLimit:!1,limitRateMs:0,targetDeltaMs:1e3/60,smoothStep:!0}:{fpsLimit:30,targetFps:30,hasFpsLimit:!0,limitRateMs:1e3/30,targetDeltaMs:1e3/30,smoothStep:!1}}function $o(e){const t=_t(e);return{target:t.targetFps,limit:t.fpsLimit,min:20,smoothStep:t.smoothStep,forceSetTimeOut:!1}}function et(e,t){var a,r,l;const n=_t(t),o=e.loop;o.fpsLimit=n.fpsLimit,o.targetFps=n.targetFps,o.hasFpsLimit=n.hasFpsLimit,o._limitRate=n.limitRateMs,o._target=n.targetDeltaMs,o.smoothStep=n.smoothStep,(a=o.resetDelta)==null||a.call(o),o.running&&((r=o.sleep)==null||r.call(o),(l=o.wake)==null||l.call(o,!0))}function Go(e,t){let n=!1,o=Ao(Te,!1),a=Wt(),r=t.getState();const l=document.createElement("aside");Le(l),ne(l,{position:"fixed",right:w.offset.edge,bottom:w.offset.dockBottom,zIndex:w.zIndex.controls,pointerEvents:"none",display:"flex",flexDirection:"column",alignItems:"flex-end",gap:"12px"});const h=wt("Host-Steuerung",`
    <svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">
      <path d="M9.7 4.2 12 2.9l2.3 1.3.7 2.1 2.2.5 1.3 2.3-1.5 1.7.1 2.4 1.4 1.8-1.3 2.3-2.2.5-.7 2.1L12 21.1l-2.3-1.3-.7-2.1-2.2-.5-1.3-2.3 1.4-1.8.1-2.4-1.5-1.7 1.3-2.3 2.2-.5.7-2.1Z" />
      <circle cx="12" cy="12" r="3.35" />
      <path d="M12 8.65v1.2M15.35 12h-1.2M12 15.35v-1.2M8.65 12h1.2" opacity="0.78" />
    </svg>
  `);h.style.pointerEvents="auto",l.appendChild(h);const m=ze("dark");ne(m,{pointerEvents:"auto",display:o?"grid":"none",width:"min(396px, calc(100vw - 24px))",maxHeight:"calc(100vh - 32px)",overflowY:"auto"}),l.insertBefore(m,h);const k=document.createElement("div");k.style.display="flex",k.style.alignItems="start",k.style.justifyContent="space-between",k.style.gap="12px",m.appendChild(k);const c=document.createElement("div");c.style.display="grid",c.style.gap="4px",k.appendChild(c);const i=document.createElement("strong");i.textContent="Host-Steuerung",i.style.fontFamily=T.titleFont,i.style.fontSize="20px",i.style.letterSpacing="0.02em",c.appendChild(i);const b=document.createElement("div");b.style.fontSize="12px",b.style.color="var(--muted)",b.textContent="FPS, Spieler und Schnellzugriff",c.appendChild(b);const y=be("Schliessen");k.appendChild(y);const v=document.createElement("div");v.style.display="grid",v.style.gridTemplateColumns="1fr auto",v.style.gap="10px",m.appendChild(v);const g=We("dark");g.style.padding="10px 12px",g.style.fontFamily=T.monoFont,g.style.fontSize="26px",g.style.fontWeight="800",g.style.letterSpacing="0.14em",g.style.textAlign="center",g.style.display="flex",g.style.alignItems="center",g.style.justifyContent="space-between",g.style.gap="12px",g.style.gridColumn="1 / -1",v.appendChild(g);const L=document.createElement("span");L.style.minWidth="0",L.style.overflowWrap="anywhere",g.appendChild(L);const S=document.createElement("img");S.width=132,S.height=132,ne(S,{display:"none",flexShrink:"0",background:"#ffffff"}),g.appendChild(S);let E=null;const C=We("dark");C.style.display="grid",C.style.alignContent="center",C.style.justifyItems="end",C.style.padding="10px 12px",C.style.fontSize="12px",C.style.color="var(--muted)",C.style.textAlign="right",C.style.whiteSpace="pre-line",C.style.gridColumn="1 / -1",v.appendChild(C);const G=be("","neutral");m.appendChild(G),G.addEventListener("click",()=>{t.returnToGameSelection(),o=!1,Ie(Te,!1),ge()});const I=document.createElement("section");I.style.display="grid",I.style.gap="8px",m.appendChild(I);const V=document.createElement("div");V.textContent="FPS",V.style.fontSize="12px",V.style.letterSpacing="0.12em",V.style.textTransform="uppercase",V.style.color="var(--muted)",I.appendChild(V);const O=document.createElement("div");O.style.display="grid",O.style.gridTemplateColumns="repeat(2, minmax(0, 1fr))",O.style.gap="8px",I.appendChild(O);const _=new Map;for(const f of Po){const p=document.createElement("button");p.type="button",p.textContent=`${f}`,p.style.padding="14px 12px",p.style.borderRadius="16px",p.style.border=w.border.subtle,p.style.background=T.panelMuted,p.style.color=T.text,p.style.fontFamily=T.titleFont,p.style.fontSize="18px",p.style.fontWeight="800",p.style.letterSpacing="0.06em",p.style.cursor="pointer",p.style.minHeight="52px",O.appendChild(p),_.set(f,p),p.addEventListener("click",()=>{a!==f&&(a=f,zo(Dt,f),et(e,f),ge())})}const Q=document.createElement("section");Q.style.display="grid",Q.style.gap="8px",m.appendChild(Q);const N=document.createElement("div");N.style.display="flex",N.style.alignItems="baseline",N.style.justifyContent="space-between",N.style.gap="12px",Q.appendChild(N);const J=document.createElement("div");J.style.fontSize="12px",J.style.letterSpacing="0.12em",J.style.textTransform="uppercase",J.style.color="var(--muted)",N.appendChild(J);const Y=document.createElement("output");Y.style.fontFamily=T.monoFont,Y.style.fontSize="16px",Y.style.color=T.text,N.appendChild(Y);const s=document.createElement("input");s.type="range",s.min="0",s.max="100",s.step="5",s.value=String(Math.round(Kt()*100)),s.style.width="100%",s.style.minHeight="40px",s.style.accentColor=T.accent,s.style.cursor="pointer",Q.appendChild(s);function d(){const f=Number(s.value);Y.textContent=f===0?"—":`${f}%`}s.addEventListener("input",()=>{fo(Number(s.value)/100),d()}),d();const x=document.createElement("section");x.style.display="grid",x.style.gap="8px",m.appendChild(x);const R=document.createElement("div");R.style.display="flex",R.style.alignItems="baseline",R.style.justifyContent="space-between",R.style.gap="12px",x.appendChild(R);const z=document.createElement("div");z.style.fontSize="12px",z.style.letterSpacing="0.12em",z.style.textTransform="uppercase",z.style.color="var(--muted)",R.appendChild(z);const j=document.createElement("output");j.style.fontFamily=T.monoFont,j.style.fontSize="16px",j.style.color=T.text,R.appendChild(j);const A=document.createElement("input");A.type="range",A.min="0",A.max="100",A.step="5",A.value=String(Math.round(Vt()*100)),A.style.width="100%",A.style.minHeight="40px",A.style.accentColor=T.accent,A.style.cursor="pointer",x.appendChild(A);const M=()=>{const f=Number(A.value);j.textContent=f===0?"—":`${f}%`};A.addEventListener("input",()=>{io(Number(A.value)/100),M()}),M();const F=document.createElement("section");F.style.display="grid",F.style.gap="8px",m.appendChild(F);const H=document.createElement("div");H.style.fontSize="12px",H.style.letterSpacing="0.12em",H.style.textTransform="uppercase",H.style.color="var(--muted)",F.appendChild(H);const X=document.createElement("div");X.style.display="grid",X.style.gridTemplateColumns="repeat(2, minmax(0, 1fr))",X.style.gap="8px",F.appendChild(X);const ae=new Map;for(const f of gn){const p=document.createElement("button");p.type="button",p.style.padding="13px 12px",p.style.borderRadius="14px",p.style.border=w.border.subtle,p.style.background=T.panelMuted,p.style.color=T.text,p.style.fontFamily=T.titleFont,p.style.fontSize="16px",p.style.fontWeight="800",p.style.cursor="pointer",p.style.minHeight="48px",X.appendChild(p),ae.set(f,p),p.addEventListener("click",()=>t.setTheme(f))}const re=document.createElement("section");re.style.display="grid",re.style.gap="8px",m.appendChild(re);const K=document.createElement("div");K.style.fontSize="12px",K.style.letterSpacing="0.12em",K.style.textTransform="uppercase",K.style.color="var(--muted)",re.appendChild(K);const Z=document.createElement("div");Z.style.display="grid",Z.style.gridTemplateColumns="repeat(2, minmax(0, 1fr))",Z.style.gap="8px",re.appendChild(Z);const ve=new Map;for(const f of cn){const p=document.createElement("button");p.type="button",p.textContent=un[f],p.style.padding="13px 12px",p.style.borderRadius="14px",p.style.border=w.border.subtle,p.style.background=T.panelMuted,p.style.color=T.text,p.style.fontFamily=T.titleFont,p.style.fontSize="16px",p.style.fontWeight="800",p.style.cursor="pointer",p.style.minHeight="48px",Z.appendChild(p),ve.set(f,p),p.addEventListener("click",()=>{t.setLanguage(f)})}const le=document.createElement("section");le.style.display="none",le.style.gap="8px",m.appendChild(le);const se=document.createElement("div");se.style.fontSize="12px",se.style.letterSpacing="0.12em",se.style.textTransform="uppercase",se.style.color="var(--muted)",le.appendChild(se);const D=document.createElement("div");D.style.fontSize="14px",D.style.lineHeight="1.4",le.appendChild(D);const ce=be("","danger");ce.addEventListener("click",()=>t.reclaimHostControl()),le.appendChild(ce);const xe=document.createElement("section");xe.style.display="grid",xe.style.gap="8px",m.appendChild(xe);const me=document.createElement("div");me.style.display="flex",me.style.alignItems="center",me.style.justifyContent="space-between",me.style.gap="12px",xe.appendChild(me);const he=document.createElement("div");he.textContent="Spieler",he.style.fontSize="12px",he.style.letterSpacing="0.12em",he.style.textTransform="uppercase",he.style.color="var(--muted)",me.appendChild(he);const Ae=document.createElement("div");Ae.style.fontSize="12px",Ae.style.color="var(--muted)",me.appendChild(Ae);const ke=document.createElement("div");ke.style.display="grid",ke.style.gap="8px",xe.appendChild(ke);const Ee=document.createElement("div");Ee.style.fontSize="12px",Ee.style.color="var(--muted)",Ee.style.lineHeight="1.4",xe.appendChild(Ee);function Ut(f){m.style.display=o?"grid":"none",St(h,{active:o,label:f});const p=document.documentElement.getAttribute(He)==="on";h.style.display=p?"none":"grid"}function Me(){var f;return((f=r.room)==null?void 0:f.language)??r.preferredLanguage}function Jt(f){var ee;const p=((ee=r.room)==null?void 0:ee.hostControl.holderName)??null;le.style.display=p?"grid":"none",p&&(se.textContent=f.hostControlDelegatedTitle,D.textContent=f.hostControlDelegatedBody(p),ce.textContent=f.hostControlReclaim)}function Qt(){var ue;const f=U(Me()),p=r.room,ee=(p==null?void 0:p.selectedGameId)??null,ie=ee?((ue=p==null?void 0:p.availableGames.find(de=>de.id===ee))==null?void 0:ue.displayName)??f.noGame:f.noGame,q=((p==null?void 0:p.players)??[]).filter(de=>de.connected).length,$=(p==null?void 0:p.players.length)??0,te=Et(p)??"lobby";L.textContent=`${f.roomCode}
${(p==null?void 0:p.code)??"----"}`,S.alt=f.scanQr;const oe=(p==null?void 0:p.joinUrl)??null;oe!==E&&(E=oe,S.style.display="none",S.removeAttribute("src"),oe&&tt.toDataURL(oe,{width:264,margin:4,errorCorrectionLevel:"M",color:{dark:"#000000",light:"#ffffff"}}).then(de=>{n||E!==oe||(S.src=de,S.style.display="block")}).catch(()=>{!n&&E===oe&&(E=null)})),g.style.whiteSpace="pre-line",g.style.fontSize="20px",G.textContent=`${f.backToMenu} (G)`,G.disabled=!p,g.style.opacity=p?"1":"0.65",C.textContent=p?`${ie}
${q}/${$} ${f.players.toLowerCase()} | ${f.lifecycle(te)}`:r.connected?`${f.connected}
${f.waitingForRoom}`:`${f.offline}
${f.connectionMissing}`}function Zt(){const f=U(Me()),p=r.room,ee=(p==null?void 0:p.players)??[],ie=ee.filter($=>$.connected).length,q=Tt(p);if(Ae.textContent=`${ie}/${ee.length}`,ke.replaceChildren(),Ee.textContent=q?f.moderationAllowed:f.moderationLocked,ee.length===0){const $=document.createElement("div");$.textContent=p?f.noPlayersConnected:f.roomListPending,$.style.padding="12px",$.style.borderRadius=w.radius.control,$.style.background=T.panelMuted,$.style.border=w.border.subtle,$.style.color=T.muted,$.style.fontSize="13px",$.style.lineHeight="1.4",ke.appendChild($);return}for(const $ of ee){const te=document.createElement("div");te.style.display="grid",te.style.gridTemplateColumns="minmax(0, 1fr) auto",te.style.gap="10px",te.style.alignItems="center",te.style.padding="10px 12px",te.style.borderRadius=w.radius.control,te.style.background=T.panelMuted,te.style.border=w.border.subtle;const oe=document.createElement("div");oe.style.display="grid",oe.style.gap="4px",te.appendChild(oe);const ue=document.createElement("div");ue.textContent=$.name,ue.style.fontSize="16px",ue.style.fontWeight="700",ue.style.lineHeight="1.2",oe.appendChild(ue);const de=document.createElement("div");de.textContent=`${$.connected?"online":$.presence} | ${$.isReady?f.ready:f.notReady}`,de.style.fontSize="12px",de.style.color=T.muted,oe.appendChild(de);const W=document.createElement("button");W.type="button",W.textContent=f.kick,W.title=f.kickPlayer($.name),W.style.padding="10px 12px",W.style.borderRadius="12px",W.style.border=w.border.subtle,W.style.background=kt.color.dangerSoft,W.style.color=T.danger,W.style.fontFamily=T.bodyFont,W.style.fontSize="13px",W.style.fontWeight="700",W.style.cursor=q?"pointer":"not-allowed",W.style.minWidth="96px",W.style.minHeight="40px",W.disabled=!q,W.style.opacity=q?"1":"0.52",te.appendChild(W),W.addEventListener("click",()=>{q&&t.kickPlayer($.id)}),ke.appendChild(te)}}function ge(){var ee;const f=U(Me());Ut(f.hostControlsTitle),i.textContent=f.hostControlsTitle,b.textContent=f.hostControlsSubtitle,y.textContent=f.close,V.textContent=f.fpsLabel,K.textContent=f.languageLabel,H.textContent=f.themeLabel,J.textContent=f.musicVolumeLabel,s.setAttribute("aria-label",f.musicVolumeLabel),z.textContent=f.soundEffectsVolumeLabel,A.setAttribute("aria-label",f.soundEffectsVolumeLabel);for(const[ie,q]of ae){const $=(((ee=r.room)==null?void 0:ee.theme)??"light")===ie;q.textContent=ie==="dark"?f.themeDark:f.themeLight,q.style.background=$?T.accent:T.panelMuted,q.style.borderColor=$?T.accentStrong:T.line,q.style.color=$?T.onAccent:T.text}he.textContent=f.players,Jt(f),Qt(),Zt();for(const[ie,q]of _){const $=ie===a;q.style.background=$?T.accent:T.panelMuted,q.style.borderColor=$?T.accentStrong:T.line,q.style.boxShadow=$?w.focusRing:"none",q.style.color=$?T.onAccent:T.text}const p=Me();for(const[ie,q]of ve){const $=ie===p;q.style.background=$?T.accent:T.panelMuted,q.style.borderColor=$?T.accentStrong:T.line,q.style.boxShadow=$?w.focusRing:"none",q.style.color=$?T.onAccent:T.text}}h.addEventListener("click",()=>{o=!o,Ie(Te,o),ge()});const at=()=>{o=!o,Ie(Te,o),ge()};window.addEventListener(_e,at),y.addEventListener("click",()=>{o=!1,Ie(Te,o),ge()}),document.body.appendChild(l),et(e,a);const Yt=t.subscribe(f=>{r=f,!n&&ge()});return ge(),()=>{n=!0,Yt(),window.removeEventListener(_e,at),l.remove()}}function jo(){return window.location.origin}function Io(e=null){so();const t=jo(),n=new wo(t,e),o=Wt(),a=$o(o),r=new pe.Game({type:pe.CANVAS,parent:"app",width:1280,height:720,backgroundColor:T.background,fps:a,scale:{mode:pe.Scale.RESIZE,autoCenter:pe.Scale.CENTER_BOTH,autoRound:!0},scene:[fn,...pn]});return et(r,o),r.registry.set("hostClient",n),r.registry.set(mn,kt),n.subscribe(()=>{n.consumeThemeChange()&&(r.scene.getScenes(!0).forEach(l=>l.scene.restart()),r.canvas.style.background=T.background)}),vo(r,n),Xn(n),Lo(n),Cn(r,n),Go(r,n),Eo(n),To(n),oo(n),ao(),ro(n),bo(n),n.connect(),r}var yt;const Ho=((yt=new URLSearchParams(window.location.search).get("room"))==null?void 0:yt.trim().toUpperCase())||null;Io(Ho);
