var Xt=Object.defineProperty;var en=(e,t,n)=>t in e?Xt(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n;var q=(e,t,n)=>en(e,typeof t!="symbol"?t+"":t,n);import{P as ke}from"./phaser-DDdw4c5O.js";import{P as tn,c as wt,n as St,e as nn,i as on,r as an,a as rn,b as ln,S as sn,s as dn,d as cn,l as un,f as pn,H as mn}from"./game-external-DG4j4Cn0.js";import{r as Ie,e as je,l as He,n as it,a as hn,t as $e,b as dt,h as E,c as gn,p as Ct,B as fn}from"./host-scenes-CYODvYJt.js";import{Q as at}from"./qrcode-eLwDXWG9.js";import{l as yn}from"./socket-io-BgqOfKoS.js";import"./vendor-CJPkSP-w.js";(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))o(a);new MutationObserver(a=>{for(const r of a)if(r.type==="childList")for(const l of r.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&o(l)}).observe(document,{childList:!0,subtree:!0});function n(a){const r={};return a.integrity&&(r.integrity=a.integrity),a.referrerPolicy&&(r.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?r.credentials="include":a.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function o(a){if(a.ep)return;a.ep=!0;const r=n(a);fetch(a.href,r)}})();const _e="hostPerfTelemetry";function Ue(e){return e.registry.get(_e)??new Map}class bn{constructor(t,n,o=n){q(this,"tracker");this.game=t,this.sceneKey=n,this.tracker=new tn({sourceKind:"host",ownerKey:n,sourceId:o,publishEveryMs:120,onPublish:a=>{const r=wt(a);if(!r)return;const l=new Map(Ue(this.game));l.set(this.sceneKey,r),this.game.registry.set(_e,l)}})}sample(t){return this.tracker.sample(t)}clear(){this.tracker.clear();const t=new Map(Ue(this.game));t.delete(this.sceneKey),this.game.registry.set(_e,t)}}function vn(e){return Array.from(Ue(e).values())}const xn=["click","dblclick","contextmenu","mousedown","mousemove","mouseup","pointerdown","pointermove","pointerup","pointercancel","touchstart","touchmove","touchend","touchcancel","wheel"],k={zIndex:{join:String(He.join),debug:String(He.debug),dock:String(He.dock),controls:String(He.controls)},offset:{edge:"18px",dockBottom:"16px"},surface:{glass:"var(--scrim-surface)",glassStrong:"var(--surface)",glassDeep:"var(--scrim-surface-soft)"},border:{subtle:"1px solid var(--line)"},shadow:{dock:je.dock,dockActive:je.dockActive,panel:je.panel,card:je.card},radius:{panel:`${Ie.lg}px`,section:`${Ie.md}px`,control:`${Ie.sm}px`,pill:`${Ie.pill}px`},focusRing:"0 0 0 3px var(--accent-strong)"};function ue(e,t){Object.assign(e.style,t)}function Re(e){const t=n=>{n.stopPropagation()};for(const n of xn)e.addEventListener(n,t)}function Ge(e="dark"){const t=document.createElement("div");return Re(t),ue(t,{display:"grid",gap:"12px",padding:"16px",background:e==="paper"?k.surface.glassStrong:k.surface.glass,border:k.border.subtle,borderRadius:k.radius.panel,boxShadow:k.shadow.panel,color:"var(--ink)",fontFamily:"var(--font-body)",backdropFilter:e==="paper"?"none":"blur(10px)"}),t}function Je(e="dark"){const t=document.createElement("div");return ue(t,{borderRadius:k.radius.section,border:k.border.subtle,background:e==="paper"?"var(--surface-muted)":k.surface.glassDeep}),t}function Ce(e,t="neutral"){const n=document.createElement("button");n.type="button",n.textContent=e;const o=t==="danger"?{border:"1px solid color-mix(in srgb, var(--danger) 40%, transparent)",background:"var(--danger-soft)",color:"var(--danger)"}:t==="accent"?{border:"1px solid var(--accent)",background:"var(--accent)",color:"var(--on-accent)"}:{border:k.border.subtle,background:"var(--surface)",color:"var(--ink)"};return ue(n,{...o,padding:"8px 14px",borderRadius:k.radius.pill,fontFamily:"var(--font-body)",fontSize:"13px",fontWeight:"600",cursor:"pointer",touchAction:"manipulation",transition:"background 140ms ease, border-color 140ms ease, color 140ms ease"}),n}function zt(e,t){const n=document.createElement("button");n.type="button",ue(n,{position:"relative",overflow:"hidden",isolation:"isolate",border:k.border.subtle,borderRadius:k.radius.pill,width:"52px",height:"52px",padding:"0",background:"var(--surface)",color:"var(--ink)",fontFamily:"var(--font-body)",cursor:"pointer",boxShadow:k.shadow.dock,display:"grid",placeItems:"center",touchAction:"manipulation",transition:"transform 160ms ease, border-color 160ms ease, box-shadow 160ms ease, background 160ms ease, color 160ms ease, opacity 160ms ease",outline:"none"}),n.dataset.borderColor="var(--line)",n.dataset.boxShadow=k.shadow.dock,n.dataset.iconTransform="rotate(0deg)",n.setAttribute("aria-label",e),n.setAttribute("aria-expanded","false"),n.title=e,n.innerHTML=`
    <span data-host-chrome-icon style="display: grid; place-items: center; transition: transform 180ms ease;">
      ${t}
    </span>
  `;const o=a=>{if(n.disabled)return;const r=n.getAttribute("aria-expanded")==="true";n.style.transform=a?"translateY(-2px) scale(1.03)":"translateY(0) scale(1)",n.style.borderColor=a?"color-mix(in srgb, var(--accent) 55%, transparent)":n.dataset.borderColor??"var(--line)",n.style.boxShadow=a?`${je.panel}, ${k.focusRing}`:n.dataset.boxShadow??k.shadow.dock;const l=n.querySelector("[data-host-chrome-icon]");l&&(l.style.transform=a?r?"rotate(58deg)":"rotate(18deg)":n.dataset.iconTransform??"rotate(0deg)")};return n.addEventListener("pointerenter",()=>o(!0)),n.addEventListener("pointerleave",()=>o(!1)),n.addEventListener("focus",()=>o(!0)),n.addEventListener("blur",()=>o(!1)),n}function Lt(e,t){const n=t.active===!0,o=t.disabled===!0,a=n?"var(--accent-strong)":"var(--line)",r=n?k.shadow.dockActive:k.shadow.dock,l=n?"rotate(45deg)":"rotate(0deg)",d=e.querySelector("[data-host-chrome-icon]");e.dataset.borderColor=a,e.dataset.boxShadow=r,e.dataset.iconTransform=l,e.disabled=o,e.style.background=n?"var(--accent)":"var(--surface)",e.style.borderColor=a,e.style.boxShadow=r,e.style.color=n?"var(--on-accent)":"var(--ink)",e.style.cursor=o?"default":"pointer",e.style.opacity=o?"0.45":"1",e.style.transform="translateY(0) scale(1)",e.setAttribute("aria-expanded",n?"true":"false"),t.label&&(e.title=t.label,e.setAttribute("aria-label",t.label)),d&&(d.style.transform=l)}const Et="open-party-lab.host-debug-overlay";function Tt(){return typeof window<"u"&&typeof window.localStorage<"u"}function kn(){return typeof window>"u"?!1:new URLSearchParams(window.location.search).get("debug")==="1"?!0:Tt()?window.localStorage.getItem(Et)==="1":!1}function wn(e){Tt()&&window.localStorage.setItem(Et,e?"1":"0")}function Sn(e){return e.renderer instanceof ke.Renderer.Canvas.CanvasRenderer?"Canvas":e.renderer instanceof ke.Renderer.WebGL.WebGLRenderer?"WebGL":"Unbekannt"}function ct(e,t,n){const o=vn(e),a=(n?o.find(l=>l.ownerKey===n):null)??null;return a!=null&&a.tags.mapId?a:o.filter(l=>l.tags.gameId===t).sort((l,d)=>d.updatedAtMs-l.updatedAtMs)[0]??a??null}function Cn(e,t){let n=kn(),o=!1,a=0,r=!1,l=!1,d=0,m=0,u="Bereit",y=[],i=0;const c=[],v=document.createElement("aside");Re(v),ue(v,{position:"fixed",left:k.offset.edge,bottom:k.offset.edge,zIndex:k.zIndex.debug,maxWidth:"min(340px, calc(100vw - 24px))",pointerEvents:"none",display:n?"block":"none"});const f=Ge("dark");f.style.gap="8px",f.style.padding="12px 14px",f.style.boxShadow=k.shadow.card,f.style.color="var(--ink)",f.style.fontFamily="var(--font-mono)",f.style.pointerEvents="auto",v.appendChild(f);const b=document.createElement("strong");b.textContent="Debug",b.style.fontSize="13px",b.style.letterSpacing="0.08em",f.appendChild(b);const g=document.createElement("div");g.style.display="flex",g.style.gap="8px",g.style.flexWrap="wrap",f.appendChild(g);const z=document.createElement("button");z.type="button",z.style.padding="6px 10px",z.style.borderRadius="10px",z.style.border=k.border.subtle,z.style.background="var(--danger-soft)",z.style.color="var(--danger)",z.style.font="inherit",z.style.cursor="pointer",g.appendChild(z);const w=document.createElement("button");w.type="button",w.style.padding="6px 10px",w.style.borderRadius="10px",w.style.border=k.border.subtle,w.style.background="var(--accent-soft)",w.style.color="var(--accent-strong)",w.style.font="inherit",w.style.cursor="pointer",g.appendChild(w);const L=document.createElement("div");L.style.fontSize="11px",L.style.lineHeight="1.35",L.style.color="var(--accent-strong)",f.appendChild(L);const S=document.createElement("pre");S.style.margin="0",S.style.whiteSpace="pre-wrap",S.style.fontSize="16px",S.style.fontWeight="700",S.style.lineHeight="1.45",S.style.color="var(--ink-soft)",f.appendChild(S),document.body.appendChild(v);function R(C){for(;c.length>0&&C-c[0]>1e3;)c.shift();if(c.length<2)return c.length===1&&C-c[0]<=250?i:0;const M=c[0]??C,I=c[c.length-1]??C,Y=Math.max(1,I-M);return(c.length-1)*1e3/Y}function P(){const C=performance.now();c.push(C),i=R(C)}e.events.on(ke.Core.Events.POST_STEP,P);function F(){v.style.display=n?"block":"none"}function U(){return n||r||l}function B(){if(z.textContent=r?"Stop":"Record",z.disabled=l,w.textContent=l?"Speichern...":"Log sichern",w.disabled=l||y.length===0,z.style.opacity=l?"0.55":"1",w.style.opacity=w.disabled?"0.55":"1",r){const C=Math.max(0,performance.now()-d);L.textContent=`Aufnahme laeuft | ${y.length} Samples | ${(C/1e3).toFixed(1)} s`;return}L.textContent=u}async function ne(){var N,he,ge,pe;if(l||y.length===0)return;l=!0,u="Speichere Log...",B();const C=t.getState(),M=e.scene.getScenes(!0)[0],I=ct(e,((N=C.room)==null?void 0:N.selectedGameId)??null,(M==null?void 0:M.scene.key)??null),Y=Date.now(),oe={capturedAt:new Date(Y).toISOString(),capturedAtMs:Y,sourceKind:"host",source:"host-debug-overlay",roomCode:((he=C.room)==null?void 0:he.code)??null,gameId:((ge=C.room)==null?void 0:ge.selectedGameId)??null,sceneKey:(I==null?void 0:I.ownerKey)??(M==null?void 0:M.scene.key)??null,mapId:typeof(I==null?void 0:I.tags.mapId)=="string"?I.tags.mapId:null,renderer:Sn(e),userAgent:navigator.userAgent,meta:{currentSceneKey:(M==null?void 0:M.scene.key)??null,viewportWidth:window.innerWidth,viewportHeight:window.innerHeight,devicePixelRatio:window.devicePixelRatio},sampleCount:y.length,durationMs:y.length>0?((pe=y[y.length-1])==null?void 0:pe.elapsedMs)??0:0,samples:y},ae=await t.savePerfLog(oe);l=!1,ae.ok?(u=`Gespeichert: ${ae.file??"Temp/perf-logs"}`,y=[],r=!1,d=0,m=0):u=`Fehler: ${ae.error??"Log konnte nicht gespeichert werden."}`,B(),D()}function D(){var ae,N,he;if(!U()||(i=R(performance.now()),S.textContent=`FPS ${i.toFixed(1)}`,!r))return;const C=t.getState(),M=e.scene.getScenes(!0)[0],I=C.game,Y=ct(e,((ae=C.room)==null?void 0:ae.selectedGameId)??null,(M==null?void 0:M.scene.key)??null),oe=performance.now();oe-m>=200&&(y.push({capturedAtMs:Date.now(),elapsedMs:oe-d,fps:i,frameTimeMs:e.loop.delta,phase:(I==null?void 0:I.phase)??null,perfMetrics:wt(Y),info:{sceneKey:(M==null?void 0:M.scene.key)??null,roomCode:((N=C.room)==null?void 0:N.code)??null,gameId:((he=C.room)==null?void 0:he.selectedGameId)??null}}),m=oe,B())}function Q(){if(o)return;const C=performance.now();U()&&C-a>=200&&(D(),a=C),window.requestAnimationFrame(Q)}function J(C){if(C.repeat||C.key.toLowerCase()!=="d")return;const M=C.target,I=M==null?void 0:M.tagName;I==="INPUT"||I==="TEXTAREA"||I==="SELECT"||(M==null?void 0:M.isContentEditable)===!0||(n=!n,wn(n),F(),D())}return z.addEventListener("click",()=>{if(!l){if(r){r=!1,u=`${y.length} Samples bereit.`,B();return}y=[],r=!0,d=performance.now(),m=0,u="Aufnahme gestartet.",B(),D()}}),w.addEventListener("click",()=>{ne()}),window.addEventListener("keydown",J),F(),B(),U()&&D(),window.requestAnimationFrame(Q),()=>{o=!0,e.events.off(ke.Core.Events.POST_STEP,P),window.removeEventListener("keydown",J),v.remove()}}const zn=5*6e4;function Pt(e){var t;return((t=e==null?void 0:e.currentRound)==null?void 0:t.phase)??(e==null?void 0:e.lifecycle)??null}function Te(e){return!!(e!=null&&e.currentRound&&e.currentRound.phase!=="finished")}function Rt(e){return!Te(e)}const Ln={es:{showRules:"Ver reglas",shuffleTeams:"Mezclar equipos",reconnectingToRoom:"Se perdió la conexión. Reconectando con la sala…",connectionFailed:"No se pudo conectar con el servidor",tryAgainOffline:"Sin conexión. Vuelve a intentarlo.",tryAgainTimeout:"Sin respuesta. Vuelve a intentarlo.",shellKicker:"Elige un juego",shellTitle:"¿A qué jugamos?",shellSetupKicker:"Ajustes",shellStartRound:"Iniciar ronda",shellRoundRunning:"Ronda en curso",shellBackToCatalog:"Volver a los juegos",shellRosterEmpty:"Aún no hay nadie. Escanea el código para unirte.",roomExpiryTitle:"La sala cerrará pronto",roomExpiryExtend:"Ampliar 1 hora",roomExpiryExtending:"Ampliando…",roomExpiryExtended:"Se amplió la sala una hora.",roundPausedTitle:"Ronda en pausa",roundPausedByScreen:"El menú del anfitrión está abierto.",roundPausedHint:"La ronda se reanuda al cerrar el menú.",hostControlRequestTitle:"¿Ceder el control?",hostControlRequestHint:"La selección de juegos, el inicio de rondas y la gestión de jugadores pasan al celular.",hostControlAllow:"Permitir",hostControlDeny:"Rechazar",hostControlDelegatedTitle:"Control desde el celular",hostControlReclaim:"Recuperar el control",languageLabel:"Idioma",themeLabel:"Tema",themeLight:"Claro",themeDark:"Oscuro",phoneController:"Control desde el celular",showPhoneController:"Mostrar el control para celular",hide:"Ocultar",fullscreen:"Pantalla completa",exitFullscreen:"Salir de pantalla completa",fpsLabel:"FPS",musicVolumeLabel:"Música",soundEffectsVolumeLabel:"Efectos de sonido",hostControlsTitle:"Controles del anfitrión",hostControlsSubtitle:"Audio, video, idioma, jugadores",close:"Cerrar",noGame:"Sin juego",connected:"Conectado",waitingForRoom:"Esperando una sala",offline:"Sin conexión",connectionMissing:"Sin conexión",players:"Jugadores",selected:"Seleccionado",lobby:"Sala de espera",connectedShort:"conectado",noPlayersJoined:"Aún no se ha unido nadie.",noPlayersConnected:"Aún no hay jugadores conectados.",roomListPending:"La lista aparecerá cuando haya una sala.",moderationAllowed:"Puedes retirar jugadores antes o entre rondas.",moderationLocked:"No se puede retirar a un jugador durante una ronda.",ready:"listo",waiting:"en espera",reconnecting:"reconectando",notReady:"no está listo",kick:"Retirar",roomCode:"CÓDIGO DE SALA",join:"Unirse",lobbyTitle:"Sala de espera",lobbyPlayersTitle:"Jugadores en la sala",quickStartTitle:"Inicio rápido",gameSelectionFallback:"Selección de juegos",gameSelectRoundActiveSubtitle:"La lista de juegos está abierta. Puedes elegir e iniciar otro juego al terminar la ronda.",gameSelectAutoReadySubtitle:"Elige un juego con el mouse o una tecla numérica. La ronda empieza cuando todos estén listos.",gameSelectClassicSubtitle:"Elige un juego con el mouse o una tecla numérica. Pulsa la barra espaciadora para iniciar la ronda.",playerStatusTitle:"Estado de los jugadores",noActiveGameTitle:"No hay un juego activo",noActiveGameSelectLine:"Elige una tarjeta de juego.",noActiveGameRoundActiveLine:"Cuando termine la ronda, podrás elegir otro juego aquí.",noActiveGameStartLine:"Según el juego, la ronda empieza cuando todos estén listos o al pulsar la barra espaciadora.",activeRoundLockedLine:"Podrás elegir otro juego cuando termine la ronda.",setupChoicePendingLine:"Todos deben hacer su selección primero.",autoReadyLine:"Todos deben indicar en su celular que están listos.",spaceStartLine:"Pulsa la barra espaciadora para empezar cuando haya suficientes jugadores.",setupControlsLine:"Puedes configurar las opciones de este juego aquí.",afterRoundSwitchLine:"Al terminar la ronda, podrás cambiar de juego.",autoStartsWhenReadyLine:"La ronda empieza automáticamente cuando todos estén listos.",readyVisibleLine:"Aquí puedes ver quién está listo y el estado de la ronda.",setupFollowsTitle:"Siguiente paso: ajustes",readyToStartTitle:"Todo listo para empezar",backToMenu:"Volver al menú",backToMenuShort:"Menú",gameLobbySubtitle:"Configuren la ronda y empiecen juntos.",gameLobbySetupTitle:"Ajustes de la ronda",characterSelecting:"Eligiendo personaje",errorLabel:"Error",roomPrefix:"Sala",hostCreatingRoom:"Creando sala…",hostConnecting:"Conectando con el servidor…",scanQr:"Escanea el código QR o abre el enlace en tu celular",hostPageHint:"Abre el enlace del control o escanea el código QR con el celular.",serverOnline:"Servidor conectado",serverOffline:"Servidor desconectado",readyNextTitle:"Listos para la siguiente ronda",shellNeedsPlayers:e=>`Faltan ${e} jugadores.`,shellReadyCount:(e,t)=>`${e} de ${t} listos`,roomExpiryBody:e=>`La sala cerrará en unos ${e} minutos.`,roomExpiryCountdown:e=>`La sala cerrará en ${e}.`,roundPausedByPlayer:e=>`${e} abrió el menú del anfitrión.`,hostControlRequestBody:e=>`${e} quiere tomar el control.`,hostControlDelegatedBody:e=>`${e} tiene el control.`,playerRange:(e,t)=>`${e}–${t} jugadores`,kickPlayer:e=>`Retirar a ${e}`,playersConnected:(e,t)=>`Jugadores conectados: ${e}/${t}`,morePlayers:e=>`+${e} jugadores`,quickStartLines:["Elige un juego con el mouse o una tecla numérica.","La ronda empieza automáticamente o con la barra espaciadora."],lifecycle:e=>({lobby:"Sala de espera",game_selected:"Juego seleccionado",round_intro:"Introducción",countdown:"Cuenta regresiva",playing:"En juego",locked:"Cerrada",result:"Resultado",scoreboard:"Clasificación",finished:"Terminada"})[e]??e},fr:{showRules:"Voir les règles",shuffleTeams:"Mélanger les équipes",reconnectingToRoom:"Connexion perdue. Reconnexion à la salle…",connectionFailed:"Impossible de se connecter au serveur",tryAgainOffline:"Pas de connexion. Réessayez.",tryAgainTimeout:"Pas de réponse. Réessayez.",shellKicker:"Choisissez un jeu",shellTitle:"À quoi joue-t-on ?",shellSetupKicker:"Paramètres",shellStartRound:"Lancer la manche",shellRoundRunning:"Manche en cours",shellBackToCatalog:"Retour aux jeux",shellRosterEmpty:"Il n’y a encore personne. Scannez le code pour rejoindre la salle.",roomExpiryTitle:"La salle va bientôt fermer",roomExpiryExtend:"Prolonger d’une heure",roomExpiryExtending:"Prolongation…",roomExpiryExtended:"La salle a été prolongée d’une heure.",roundPausedTitle:"Manche en pause",roundPausedByScreen:"Le menu de l’hôte est ouvert.",roundPausedHint:"La manche reprendra à la fermeture du menu.",hostControlRequestTitle:"Passer les commandes ?",hostControlRequestHint:"Le choix du jeu, le lancement des manches et la gestion des joueurs passent sur le téléphone.",hostControlAllow:"Autoriser",hostControlDeny:"Refuser",hostControlDelegatedTitle:"Le téléphone a les commandes",hostControlReclaim:"Reprendre les commandes",languageLabel:"Langue",themeLabel:"Thème",themeLight:"Clair",themeDark:"Sombre",phoneController:"Manette sur téléphone",showPhoneController:"Afficher la manette sur téléphone",hide:"Masquer",fullscreen:"Plein écran",exitFullscreen:"Quitter le plein écran",fpsLabel:"IPS",musicVolumeLabel:"Musique",soundEffectsVolumeLabel:"Effets sonores",hostControlsTitle:"Commandes de l’hôte",hostControlsSubtitle:"Son, image, langue, joueurs",close:"Fermer",noGame:"Aucun jeu",connected:"Connecté",waitingForRoom:"En attente d’une salle",offline:"Hors ligne",connectionMissing:"Connexion indisponible",players:"Joueurs",selected:"Sélectionné",lobby:"Salle d’attente",connectedShort:"connecté",noPlayersJoined:"Personne n’a encore rejoint la salle.",noPlayersConnected:"Aucun joueur connecté pour l’instant.",roomListPending:"La liste apparaît dès qu’une salle est ouverte.",moderationAllowed:"Les joueurs peuvent être retirés avant ou entre les manches.",moderationLocked:"Impossible de retirer un joueur pendant une manche.",ready:"prêt",waiting:"en attente",reconnecting:"reconnexion",notReady:"pas prêt",kick:"Retirer",roomCode:"CODE DE LA SALLE",join:"Rejoindre",lobbyTitle:"Salle d’attente",lobbyPlayersTitle:"Joueurs dans la salle",quickStartTitle:"Démarrage rapide",gameSelectionFallback:"Choix du jeu",gameSelectRoundActiveSubtitle:"Le catalogue est ouvert. Attendez la fin de la manche pour choisir et lancer un autre jeu.",gameSelectAutoReadySubtitle:"Choisissez un jeu à la souris ou avec une touche numérique. La manche commence quand tout le monde est prêt.",gameSelectClassicSubtitle:"Choisissez un jeu à la souris ou avec une touche numérique. Appuyez sur Espace pour lancer la manche.",playerStatusTitle:"État des joueurs",noActiveGameTitle:"Aucun jeu en cours",noActiveGameSelectLine:"Choisissez une carte de jeu.",noActiveGameRoundActiveLine:"Vous pourrez choisir un autre jeu ici à la fin de la manche.",noActiveGameStartLine:"Selon le jeu, la manche commence quand tout le monde est prêt ou à l’appui sur Espace.",activeRoundLockedLine:"Vous pourrez choisir un autre jeu à la fin de la manche.",setupChoicePendingLine:"Chaque joueur doit d’abord faire son choix.",autoReadyLine:"Chaque joueur doit se déclarer prêt sur son téléphone.",spaceStartLine:"Appuyez sur Espace pour commencer dès qu’il y a assez de joueurs.",setupControlsLine:"Vous pouvez régler les options du jeu ici.",afterRoundSwitchLine:"Vous pourrez changer de jeu à la fin de la manche.",autoStartsWhenReadyLine:"La manche démarre automatiquement quand tout le monde est prêt.",readyVisibleLine:"Vous pouvez voir ici qui est prêt et où en est la manche.",setupFollowsTitle:"Étape suivante : réglages",readyToStartTitle:"Tout est prêt pour démarrer",backToMenu:"Retour au menu",backToMenuShort:"Menu",gameLobbySubtitle:"Réglez la manche et démarrez ensemble.",gameLobbySetupTitle:"Réglages de la manche",characterSelecting:"Choisit un personnage",errorLabel:"Erreur",roomPrefix:"Salle",hostCreatingRoom:"Création de la salle…",hostConnecting:"Connexion au serveur…",scanQr:"Scannez le code QR ou ouvrez le lien sur votre téléphone",hostPageHint:"Ouvrez le lien de la manette ou scannez le code QR avec votre téléphone.",serverOnline:"Serveur en ligne",serverOffline:"Serveur hors ligne",readyNextTitle:"Prêts pour la prochaine manche",shellNeedsPlayers:e=>`Joueurs manquants : ${e}.`,shellReadyCount:(e,t)=>`${e} prêts sur ${t}`,roomExpiryBody:e=>`La salle fermera dans environ ${e} minutes.`,roomExpiryCountdown:e=>`La salle fermera dans ${e}.`,roundPausedByPlayer:e=>`${e} a ouvert le menu de l’hôte.`,hostControlRequestBody:e=>`${e} souhaite prendre les commandes.`,hostControlDelegatedBody:e=>`${e} a les commandes.`,playerRange:(e,t)=>`${e} à ${t} joueurs`,kickPlayer:e=>`Retirer ${e}`,playersConnected:(e,t)=>`Joueurs connectés : ${e}/${t}`,morePlayers:e=>`+${e} joueurs`,quickStartLines:["Choisissez un jeu à la souris ou avec une touche numérique.","La manche commence automatiquement ou avec Espace."],lifecycle:e=>({lobby:"Salle d’attente",game_selected:"Jeu choisi",round_intro:"Présentation",countdown:"Compte à rebours",playing:"En jeu",locked:"Verrouillée",result:"Résultat",scoreboard:"Classement",finished:"Terminée"})[e]??e},"pt-BR":{showRules:"Ver regras",shuffleTeams:"Embaralhar equipes",reconnectingToRoom:"Conexão perdida. Reconectando à sala…",connectionFailed:"Não foi possível conectar ao servidor",tryAgainOffline:"Sem conexão. Tente novamente.",tryAgainTimeout:"Sem resposta. Tente novamente.",shellKicker:"Escolha um jogo",shellTitle:"O que vamos jogar?",shellSetupKicker:"Configurações",shellStartRound:"Iniciar rodada",shellRoundRunning:"Rodada em andamento",shellBackToCatalog:"Voltar aos jogos",shellRosterEmpty:"Ainda não há ninguém. Escaneie o código para entrar.",roomExpiryTitle:"A sala vai fechar em breve",roomExpiryExtend:"Prorrogar por 1 hora",roomExpiryExtending:"Prorrogando…",roomExpiryExtended:"A sala foi prorrogada por uma hora.",roundPausedTitle:"Rodada pausada",roundPausedByScreen:"O menu do anfitrião está aberto.",roundPausedHint:"A rodada continua quando o menu for fechado.",hostControlRequestTitle:"Transferir o controle?",hostControlRequestHint:"A seleção de jogos, o início das rodadas e a lista de jogadores passam para o celular.",hostControlAllow:"Permitir",hostControlDeny:"Recusar",hostControlDelegatedTitle:"Controle pelo celular",hostControlReclaim:"Retomar o controle",languageLabel:"Idioma",themeLabel:"Tema",themeLight:"Claro",themeDark:"Escuro",phoneController:"Controle pelo celular",showPhoneController:"Mostrar controle pelo celular",hide:"Ocultar",fullscreen:"Tela cheia",exitFullscreen:"Sair da tela cheia",fpsLabel:"FPS",musicVolumeLabel:"Música",soundEffectsVolumeLabel:"Efeitos sonoros",hostControlsTitle:"Controles do anfitrião",hostControlsSubtitle:"Áudio, vídeo, idioma, jogadores",close:"Fechar",noGame:"Nenhum jogo",connected:"Conectado",waitingForRoom:"Aguardando uma sala",offline:"Offline",connectionMissing:"Sem conexão",players:"Jogadores",selected:"Selecionado",lobby:"Sala de espera",connectedShort:"conectado",noPlayersJoined:"Ninguém entrou ainda.",noPlayersConnected:"Ainda não há jogadores conectados.",roomListPending:"A lista aparece assim que uma sala for criada.",moderationAllowed:"Você pode remover jogadores antes ou entre rodadas.",moderationLocked:"Não é possível remover jogadores durante uma rodada.",ready:"pronto",waiting:"aguardando",reconnecting:"reconectando",notReady:"não está pronto",kick:"Remover",roomCode:"CÓDIGO DA SALA",join:"Entrar",lobbyTitle:"Sala de espera",lobbyPlayersTitle:"Jogadores na sala",quickStartTitle:"Início rápido",gameSelectionFallback:"Seleção de jogos",gameSelectRoundActiveSubtitle:"O catálogo está aberto. Aguarde o fim da rodada para escolher e iniciar outro jogo.",gameSelectAutoReadySubtitle:"Escolha um jogo com o mouse ou uma tecla numérica. A rodada começa quando todos estiverem prontos.",gameSelectClassicSubtitle:"Escolha um jogo com o mouse ou uma tecla numérica. Pressione Espaço para iniciar a rodada.",playerStatusTitle:"Status dos jogadores",noActiveGameTitle:"Nenhum jogo em andamento",noActiveGameSelectLine:"Escolha um cartão de jogo.",noActiveGameRoundActiveLine:"Você pode escolher outro jogo aqui quando a rodada terminar.",noActiveGameStartLine:"Dependendo do jogo, a rodada começa quando todos estiverem prontos ou ao pressionar Espaço.",activeRoundLockedLine:"Você poderá escolher outro jogo quando a rodada terminar.",setupChoicePendingLine:"Todos precisam fazer sua escolha primeiro.",autoReadyLine:"Todos precisam confirmar no celular que estão prontos.",spaceStartLine:"Pressione Espaço para começar assim que houver jogadores suficientes.",setupControlsLine:"Você pode ajustar as opções do jogo aqui.",afterRoundSwitchLine:"Você pode trocar de jogo quando a rodada terminar.",autoStartsWhenReadyLine:"A rodada começa automaticamente quando todos estiverem prontos.",readyVisibleLine:"Acompanhe aqui quem está pronto e o status da rodada.",setupFollowsTitle:"Próxima etapa: configurações",readyToStartTitle:"Tudo pronto para começar",backToMenu:"Voltar ao menu",backToMenuShort:"Menu",gameLobbySubtitle:"Configurem a rodada e comecem juntos.",gameLobbySetupTitle:"Configuração da rodada",characterSelecting:"Escolhendo personagem",errorLabel:"Erro",roomPrefix:"Sala",hostCreatingRoom:"Criando sala…",hostConnecting:"Conectando ao servidor…",scanQr:"Escaneie o código QR ou abra o link no celular",hostPageHint:"Abra o link do controle ou escaneie o código QR com o celular.",serverOnline:"Servidor online",serverOffline:"Servidor offline",readyNextTitle:"Prontos para a próxima rodada",shellNeedsPlayers:e=>`Faltam ${e} jogadores.`,shellReadyCount:(e,t)=>`${e} de ${t} prontos`,roomExpiryBody:e=>`A sala fecha em cerca de ${e} minutos.`,roomExpiryCountdown:e=>`A sala fecha em ${e}.`,roundPausedByPlayer:e=>`${e} abriu o menu do anfitrião.`,hostControlRequestBody:e=>`${e} quer assumir o controle.`,hostControlDelegatedBody:e=>`${e} está no controle.`,playerRange:(e,t)=>`${e}–${t} jogadores`,kickPlayer:e=>`Remover ${e}`,playersConnected:(e,t)=>`Jogadores conectados: ${e}/${t}`,morePlayers:e=>`+${e} jogadores`,quickStartLines:["Escolha um jogo com o mouse ou uma tecla numérica.","A rodada começa automaticamente ou com a tecla Espaço."],lifecycle:e=>({lobby:"Sala de espera",game_selected:"Jogo selecionado",round_intro:"Introdução",countdown:"Contagem regressiva",playing:"Em jogo",locked:"Bloqueada",result:"Resultado",scoreboard:"Classificação",finished:"Encerrada"})[e]??e}},At="open-party-lab.host-language";function En(){if(typeof window>"u"||typeof window.localStorage>"u")return"en";const e=window.localStorage.getItem(At);return e?St(e):"en"}function Be(e){typeof window>"u"||typeof window.localStorage>"u"||window.localStorage.setItem(At,e)}const Tn={de:{showRules:"Regeln anzeigen",shuffleTeams:"Teams neu mischen",reconnectingToRoom:"Verbindung unterbrochen. Dein Raum wird automatisch wieder verbunden…",connectionFailed:"Verbindung zum Server fehlgeschlagen",tryAgainOffline:"Keine Verbindung. Bitte erneut versuchen.",tryAgainTimeout:"Keine Antwort. Bitte erneut versuchen.",shellKicker:"Spiel waehlen",shellTitle:"Was spielen wir?",shellSetupKicker:"Einstellungen",shellStartRound:"Runde starten",shellRoundRunning:"Runde laeuft",shellBackToCatalog:"Zur Auswahl",shellRosterEmpty:"Noch niemand da. Code scannen zum Beitreten.",shellNeedsPlayers:e=>e===1?"Es fehlt noch 1 Spieler.":`Es fehlen noch ${e} Spieler.`,shellReadyCount:(e,t)=>`${e} von ${t} bereit`,roomExpiryTitle:"Raum laeuft bald ab",roomExpiryBody:e=>`Dieser Raum wird in etwa ${e} Minuten geschlossen.`,roomExpiryExtend:"Um 1 Stunde verlaengern",roomExpiryExtending:"Verlaengere...",roomExpiryExtended:"Raum um eine Stunde verlängert.",roomExpiryCountdown:e=>`Dieser Raum wird in ${e} geschlossen.`,roundPausedTitle:"Runde angehalten",roundPausedByPlayer:e=>`${e} hat das Host-Menue geoeffnet.`,roundPausedByScreen:"Das Host-Menue ist geoeffnet.",roundPausedHint:"Es geht weiter, sobald das Menue geschlossen wird.",hostControlRequestTitle:"Steuerung uebernehmen?",hostControlRequestBody:e=>`${e} moechte den Host steuern.`,hostControlRequestHint:"Spielauswahl, Rundenstart und Spielerverwaltung wandern aufs Handy.",hostControlAllow:"Erlauben",hostControlDeny:"Ablehnen",hostControlDelegatedTitle:"Handy steuert",hostControlDelegatedBody:e=>`${e} steuert den Host.`,hostControlReclaim:"Zurueckholen",languageLabel:"Sprache",themeLabel:"Design",themeLight:"Hell",themeDark:"Dunkel",phoneController:"Handy-Controller",showPhoneController:"Handy-Controller anzeigen",hide:"Verstecken",fullscreen:"Vollbild",exitFullscreen:"Vollbild beenden",fpsLabel:"FPS",musicVolumeLabel:"Musik",soundEffectsVolumeLabel:"Soundeffekte",hostControlsTitle:"Host-Steuerung",hostControlsSubtitle:"Audio, Bild, Sprache, Spieler",close:"Schliessen",noGame:"Kein Spiel",connected:"Verbunden",waitingForRoom:"Warte auf Raum",offline:"Offline",connectionMissing:"Verbindung fehlt",players:"Spieler",playerRange:(e,t)=>`${e}-${t} Spieler`,selected:"Ausgewaehlt",lobby:"Lobby",connectedShort:"verbunden",noPlayersJoined:"Noch keine Spieler beigetreten.",noPlayersConnected:"Noch keine Spieler verbunden.",roomListPending:"Sobald ein Raum da ist, erscheint die Liste hier.",moderationAllowed:"Spieler koennen im Lobby- oder Zwischenrunden-Zustand entfernt werden.",moderationLocked:"Waehrend einer aktiven Runde ist Kicken gesperrt.",ready:"bereit",waiting:"wartet",reconnecting:"verbindet neu",notReady:"nicht bereit",kick:"Kicken",kickPlayer:e=>`Spieler ${e} kicken`,roomCode:"RAUMCODE",join:"Join",lobbyTitle:"Party Lobby",lobbyPlayersTitle:"Spieler in der Lobby",quickStartTitle:"Schnellstart",quickStartLines:["Klick oder Zahlentaste waehlt ein Spiel.","Start danach automatisch oder mit SPACE."],gameSelectionFallback:"Spielauswahl",gameSelectRoundActiveSubtitle:"Die Spieluebersicht ist offen. Solange eine Runde laeuft, bleiben Auswahl und Start gesperrt.",gameSelectAutoReadySubtitle:"Spiel per Maus oder Zahlentaste wechseln. Ready-basierte Runden starten automatisch.",gameSelectClassicSubtitle:"Spiel per Maus oder Zahlentaste wechseln. Standard-Runden starten mit SPACE.",playerStatusTitle:"Spielerstatus",noActiveGameTitle:"Noch kein Spiel aktiv",noActiveGameSelectLine:"Waehle oben eine Spielkarte aus.",noActiveGameRoundActiveLine:"Die aktuelle Runde laeuft noch. Nach dem Ende kannst du hier wieder ein neues Spiel waehlen.",noActiveGameStartLine:"Danach startet die Runde je nach Spiel automatisch ueber Bereitschaft oder klassisch mit SPACE.",playersConnected:(e,t)=>`Spieler verbunden: ${e}/${t}`,activeRoundLockedLine:"Aktive Runde laeuft gerade. Die Auswahl bleibt sichtbar, ist aber bis zum Rundenende gesperrt.",setupChoicePendingLine:"Alle Spieler muessen zuerst ihre Auswahl treffen.",autoReadyLine:"Alle Spieler muessen am Handy bereit sein.",spaceStartLine:"SPACE startet die Runde, sobald genug Spieler verbunden sind.",setupControlsLine:"Dieses Spiel hat Setup-Optionen, die direkt hier gesetzt werden.",afterRoundSwitchLine:"Nach dem Rundenende kannst du hier wieder frei umschalten.",autoStartsWhenReadyLine:"Sobald alle wieder bereit sind, startet die Runde automatisch.",readyVisibleLine:"Bereitschaft und Startstatus bleiben hier sichtbar.",setupFollowsTitle:"Setup folgt",readyToStartTitle:"Startbereit",backToMenu:"Zum Hauptmenue",backToMenuShort:"Menue",gameLobbySubtitle:"Stellt die Runde ein und startet gemeinsam.",gameLobbySetupTitle:"Rundeneinstellungen",characterSelecting:"Charakter waehlt noch",morePlayers:e=>`+${e} weitere Spieler`,errorLabel:"Fehler",roomPrefix:"Raum",hostCreatingRoom:"Raum wird erstellt ...",hostConnecting:"Verbinde Host mit Server ...",scanQr:"QR scannen oder Link am Handy oeffnen",hostPageHint:"Am Handy immer den angezeigten Controller-Link oder QR-Code verwenden.",serverOnline:"Server online",serverOffline:"Server offline",readyNextTitle:"Bereit fuer die naechste Runde",lifecycle:e=>e},en:{showRules:"Szabályok",shuffleTeams:"Csapatok keverése",reconnectingToRoom:"Megszakadt a kapcsolat. Automatikus újracsatlakozás…",connectionFailed:"Nem sikerült csatlakozni a szerverhez",tryAgainOffline:"Nincs kapcsolat. Próbáld újra.",tryAgainTimeout:"Nincs válasz. Próbáld újra.",shellKicker:"Válassz játékot",shellTitle:"Mit játsszunk?",shellSetupKicker:"Beállítások",shellStartRound:"Kör indítása",shellRoundRunning:"A kör fut",shellBackToCatalog:"Vissza a játékokhoz",shellRosterEmpty:"Még nincs itt senki. Olvassátok be a QR-kódot!",shellNeedsPlayers:e=>`Még ${e} játékos kell.`,shellReadyCount:(e,t)=>`${e} / ${t} kész`,roomExpiryTitle:"A szoba hamarosan lejár",roomExpiryBody:e=>`Ez a szoba kb. ${e} perc múlva bezár.`,roomExpiryExtend:"Hosszabbítás +1 órával",roomExpiryExtending:"Hosszabbítás...",roomExpiryExtended:"Szoba meghosszabbítva 1 órával.",roomExpiryCountdown:e=>`A szoba ${e} múlva bezár.`,roundPausedTitle:"Kör szüneteltetve",roundPausedByPlayer:e=>`${e} megnyitotta a host menüt.`,roundPausedByScreen:"A host menü nyitva van.",roundPausedHint:"A játék folytatódik, amint bezárják a menüt.",hostControlRequestTitle:"Átadod az irányítást?",hostControlRequestBody:e=>`${e} szeretné irányítani a TV-t.`,hostControlRequestHint:"A játékválasztás, körindítás és játékoslista átkerül a telefonjára.",hostControlAllow:"Engedélyezés",hostControlDeny:"Elutasítás",hostControlDelegatedTitle:"Telefonos irányítás aktív",hostControlDelegatedBody:e=>`${e} irányítja a TV-t.`,hostControlReclaim:"Visszavétel",languageLabel:"Nyelv",themeLabel:"Téma",themeLight:"Világos",themeDark:"Sötét",phoneController:"Telefonos kontroller",showPhoneController:"Telefonos kontroller mutatása",hide:"Elrejtés",fullscreen:"Teljes képernyő",exitFullscreen:"Kilépés a teljes képernyőből",fpsLabel:"FPS",musicVolumeLabel:"Zene",soundEffectsVolumeLabel:"Hangeffektek",hostControlsTitle:"Host beállítások",hostControlsSubtitle:"Hang, kép, nyelv, játékosok",close:"Bezárás",noGame:"Nincs játék",connected:"Csatlakozva",waitingForRoom:"Várakozás a szobára",offline:"Offline",connectionMissing:"Nincs kapcsolat",players:"Játékosok",playerRange:(e,t)=>`${e}-${t} játékos`,selected:"Kiválasztva",lobby:"Váróterem",connectedShort:"csatlakozva",noPlayersJoined:"Még nem csatlakozott senki.",noPlayersConnected:"Még nincs csatlakozott játékos.",roomListPending:"A játékoslista a szoba létrejötte után jelenik meg.",moderationAllowed:"Játékosok eltávolíthatók a váróteremben vagy körök között.",moderationLocked:"Aktív kör közben nem lehet játékost kirúgni.",ready:"kész",waiting:"várakozik",reconnecting:"újracsatlakozik",notReady:"nincs kész",kick:"Kirúgás",kickPlayer:e=>`${e} eltávolítása`,roomCode:"SZOBAKÓD",join:"Csatlakozás",lobbyTitle:"Buli Váróterem",lobbyPlayersTitle:"Játékosok a szobában",quickStartTitle:"Gyors indítás",quickStartLines:["Kattints vagy nyomj számgombot egy játék kiválasztásához.","Ezután automatikusan vagy SPACE-szel indul a kör."],gameSelectionFallback:"Játékválasztó",gameSelectRoundActiveSubtitle:"A játéklista nyitva van. Kör közben a választás és az indítás zárolva van.",gameSelectAutoReadySubtitle:"Válassz játékot egérrel vagy számgombokkal. A kör automatikusan indul, ha mindenki kész.",gameSelectClassicSubtitle:"Válassz játékot egérrel vagy számgombokkal. Indítás SPACE-szel.",playerStatusTitle:"Játékos állapot",noActiveGameTitle:"Nincs aktív játék",noActiveGameSelectLine:"Válassz egy játékkártyát fent.",noActiveGameRoundActiveLine:"A jelenlegi kör még fut. Amint véget ér, választhatsz új játékot.",noActiveGameStartLine:"Ezután a kör automatikusan vagy SPACE gombbal indul.",playersConnected:(e,t)=>`Csatlakozva: ${e}/${t}`,activeRoundLockedLine:"Aktív kör fut. A választó látható marad, de a kör végéig zárolt.",setupChoicePendingLine:"Minden játékosnak választania kell először.",autoReadyLine:"Minden játékosnak Kész-re kell nyomnia a telefonján.",spaceStartLine:"A SPACE elindítja a kört, ha elég játékos van.",setupControlsLine:"Ennél a játéknál itt állíthatók be a kör részletei.",afterRoundSwitchLine:"A kör végén újra szabadon válthatsz játékot.",autoStartsWhenReadyLine:"Amint mindenki újra kész, a kör automatikusan indul.",readyVisibleLine:"A készültségi állapot itt követhető.",setupFollowsTitle:"Következő: Beállítások",readyToStartTitle:"Indulásra kész",backToMenu:"Vissza a menübe",backToMenuShort:"Menü",gameLobbySubtitle:"Állítsátok be a kört és indulhat a játék!",gameLobbySetupTitle:"Kör beállításai",characterSelecting:"Karakterválasztás",morePlayers:e=>`+${e} további játékos`,errorLabel:"Hiba",roomPrefix:"Szoba",hostCreatingRoom:"Szoba létrehozása ...",hostConnecting:"Csatlakozás a szerverhez ...",scanQr:"Olvasd be a QR-kódot vagy nyisd meg a linket telefonon",hostPageHint:"Telefonon mindig a kijelzett kontroller linket vagy QR-kódot használd.",serverOnline:"Szerver online",serverOffline:"Szerver offline",readyNextTitle:"Készen a következő körre",lifecycle:e=>{switch(e){case"lobby":return"váróterem";case"game_selected":return"kiválasztva";case"round_intro":return"bevezető";case"countdown":return"visszaszámlálás";case"playing":return"játékban";case"locked":return"zárolva";case"result":return"eredmény";case"scoreboard":return"ranglista";case"finished":return"vége";default:return e}}},...Ln};function te(e){return Tn[St(e)]}const Mt={...nn},Pn=new Set(["round_intro","countdown","playing","locked","result","scoreboard","finished"]);function Rn(e){return e?Mt[e]??null:null}function jt(e){if(!e.room)return{kind:"boot"};if(e.sceneOverride==="catalog")return{kind:"shell"};const t=Pt(e.room),n=Rn(e.room.selectedGameId);return t&&n&&Pn.has(t)?{kind:"game",game:n}:{kind:"shell"}}function An(e){return(e==null?void 0:e.roundCompletionMode)==="wait_for_ready"}const ut="opl-shell-styles",Mn=`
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

.opl-help-wrap {
  position: fixed;
  top: 14px;
  left: 14px;
  z-index: 9500;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  pointer-events: auto;
  font-family: var(--font-sans, "Nunito Sans", system-ui, sans-serif);
}
.opl-help-wrap[hidden] { display: none; }
.opl-help-btn {
  padding: 7px 14px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.9);
  border: 1.5px solid rgba(250, 204, 21, 0.65);
  color: #fde047;
  font-size: 13px;
  font-weight: 900;
  cursor: pointer;
  backdrop-filter: blur(8px);
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.4);
}
.opl-help-card {
  width: min(320px, 84vw);
  padding: 12px 14px;
  border-radius: 16px;
  background: rgba(10, 15, 30, 0.94);
  border: 1.5px solid rgba(255, 255, 255, 0.22);
  color: #f8fafc;
  font-size: 13px;
  line-height: 1.45;
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(10px);
  display: grid;
  gap: 6px;
}
.opl-help-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-weight: 900;
  color: #fde047;
  font-size: 14px;
}
.opl-help-close {
  background: rgba(255, 255, 255, 0.14);
  border: 0;
  color: #f8fafc;
  border-radius: 999px;
  padding: 3px 10px;
  font-size: 12px;
  font-weight: 800;
  cursor: pointer;
}
.opl-help-body {
  display: grid;
  gap: 4px;
}
`;function jn(){if(document.getElementById(ut))return;const e=document.createElement("style");e.id=ut,e.textContent=Mn,document.head.appendChild(e)}const $t={swords:"M3.5 3.5h3l10 10-3 3-10-10v-3zM20.5 3.5h-3l-4.2 4.2 3 3L20.5 6.5v-3zM6 17l-2.5 2.5M18 17l2.5 2.5M14.5 14.5L17 17l-2 2-2.5-2.5",brush:"M4 20c0-2 1-3 3-3 1.7 0 3 1.3 3 3H4zM10 17l9-9a2.1 2.1 0 0 0-3-3l-9 9",cards:"M9 8.5h7.5a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H9a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 9 8.5zM11 5.6l6.6-1.8a1.5 1.5 0 0 1 1.8 1l2 7.6M12.7 13.4h.01",chat:"M20 12a7 7 0 0 1-7 7H8l-4 3v-4.4A7 7 0 0 1 6.5 6.4 7 7 0 0 1 13 5a7 7 0 0 1 7 7z",cannon:"M3 18h5M5.5 18v-3M8 15l10-6M8 15l-1.5-3L17 6l1.5 3M19 19h2M15 19h2",car:"M4 15h16M5 15l1.6-4.4A2 2 0 0 1 8.5 9h7a2 2 0 0 1 1.9 1.6L19 15M5 15v3M19 15v3M8 18.5h1M15 18.5h1",bird:"M3.5 10.5c3.2-4.5 6.4-4.5 8.5 0 2.1-4.5 5.3-4.5 8.5 0M8 17c2-3 4.2-3 5.8 0",mask:"M4.5 6.5c5-1.6 10-1.6 15 0 0 7-3 12.5-7.5 12.5S4.5 13.5 4.5 6.5zM8.5 11c.9-.8 2.1-.8 3 0M12.5 11c.9-.8 2.1-.8 3 0M10 15.5c1.3.9 2.7.9 4 0",bolt:"M13 3L5 14h6l-1 7 8-11h-6l1-7z",sparkles:"M12 4l1.7 4.3L18 10l-4.3 1.7L12 16l-1.7-4.3L6 10l4.3-1.7L12 4zM18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8z",wand:"M5 19L15 9M15 9l1.5-1.5a2.1 2.1 0 0 1 3 3L18 12M9 4v3M7.5 5.5h3M18 15v2.5M16.75 16.25h2.5",tower:"M8 20V9l4-4 4 4v11M8 20h8M6 20h12M10.5 20v-4h3v4M9 9h6",drama:"M3 4.5h8v6.5a4 4 0 0 1-8 0V4.5zM5.5 7h.01M8.5 7h.01M5.5 9.5c.9.7 2.1.7 3 0M13 8.5h8V15a4 4 0 0 1-8 0V8.5zM15.5 11h.01M18.5 11h.01M15.5 14c.9-.7 2.1-.7 3 0",question:"M9 9a3 3 0 1 1 4.2 2.8c-.8.4-1.2 1-1.2 1.9v.6M12 18h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",ghost:"M5 20V10a7 7 0 0 1 14 0v10l-2.3-1.8L14.4 20 12 18.2 9.6 20l-2.3-1.8L5 20zM9.5 10h.01M14.5 10h.01",hand:"M9 12V5.5a1.5 1.5 0 0 1 3 0V11M12 11V4.5a1.5 1.5 0 0 1 3 0V11M15 11V6.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a5 5 0 0 1-4.3-2.5L6 15.5a1.6 1.6 0 0 1 2.6-1.9L9 14",grid:"M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",puck:"M12 6c4.4 0 8 1.1 8 2.5v7c0 1.4-3.6 2.5-8 2.5s-8-1.1-8-2.5v-7C4 7.1 7.6 6 12 6zM4 8.5c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5",star:"M12 4l2.4 5.2 5.6.7-4.1 3.9 1.1 5.6-5-2.8-5 2.8 1.1-5.6L4 9.9l5.6-.7L12 4z"},$n="star";function Gn(e){return typeof e=="string"&&e in $t}function Gt(e,t,n){if(t)return`<img src="${t}" alt="" width="${n}" height="${n}" class="opl-glyph-img" />`;const o=Gn(e)?e:$n;return`<svg viewBox="0 0 24 24" width="${n}" height="${n}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${$t[o]}" /></svg>`}const In={catalog:"M4 5h6v6H4zM14 5h6v6h-6zM4 15h6v4H4zM14 15h6v4h-6z",settings:"M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-3-1.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0-1.2-2.9H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.3-3l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 2.9-1.2V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 3 1.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.6 1z",theme:"M12 3v2M12 19v2M5 12H3M21 12h-2M6.3 6.3L4.9 4.9M19.1 19.1l-1.4-1.4M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",crown:"M4 8l3.5 3L12 5l4.5 6L20 8l-1.5 10h-13L4 8z",phone:"M9 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM11 18h2",kick:"M9 9l6 6M15 9l-6 6M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",users:"M15.5 20v-2a3.5 3.5 0 0 0-3.5-3.5H7A3.5 3.5 0 0 0 3.5 18v2M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20.5 20v-2a3.5 3.5 0 0 0-2.6-3.4M16 4.1a3.5 3.5 0 0 1 0 6.8",back:"M15 5l-7 7 7 7",play:"M7 5l11 7-11 7V5z",fullscreen:"M8 4H4v4M16 4h4v4M20 16v4h-4M4 16v4h4",dots:"M6 12h.01M12 12h.01M18 12h.01",check:"M5 12.5l4.5 4.5L19 7"};function Se(e,t,n=1.7){return`<svg viewBox="0 0 24 24" width="${t}" height="${t}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="${n}" stroke-linecap="round" stroke-linejoin="round"><path d="${In[e]}" /></svg>`}const Hn={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function T(e){return String(e).replace(/[&<>"']/g,t=>Hn[t]??t)}const It={"arena-survivor":{name:"Aréna Túlélő",eyebrow:"AKCIÓ"},buzzwort:{name:"Tabu (Buzzwort)",eyebrow:"SZÓJÁTÉK"},"chaos-kommando":{name:"Káosz-Kommandó",eyebrow:"TAKTIKAI AKCIÓ"},"drift-racer":{name:"Drift Verseny",eyebrow:"VERSENY"},"card-table":{name:"Kártyaasztal",eyebrow:"KÁRTYA"},"magic-arena":{name:"Magic Aréna 3D",eyebrow:"VARÁZSLAT"},"minions-td":{name:"Minions TD",eyebrow:"STRATÉGIA"},"air-hockey":{name:"Léghoki",eyebrow:"PÁRBAJ"},"dungeon-guild":{name:"Dungeon-Gilde 3D",eyebrow:"KALAND"},"dungeon-party":{name:"Dungeon Party",eyebrow:"KOOPERATÍV"},imposter:{name:"Imposztor",eyebrow:"BLÖFF"},"light-trails":{name:"Fénymotorok",eyebrow:"ARCADE"},pantomime:{name:"Pantomim",eyebrow:"MUTOGATÁS"},schattenjagd:{name:"Árnyékvadászat",eyebrow:"AKCIÓ"},"studenten-activity":{name:"Activity Plus",eyebrow:"BULIJÁTÉK"}};function rt(e){var t;return((t=It[e.id])==null?void 0:t.name)??e.displayName}function Ht(e){var t,n;return((t=It[e.id])==null?void 0:t.eyebrow)??ze(((n=e.visual)==null?void 0:n.eyebrow)??"")}const pt={mode:"Játékmód",circuit:"Pálya","engine class":"Géposztály","grand prix (rotate)":"Nagydíj (Váltakozó)",laps:"Körök",track:"Pálya",items:"Tárgyak","ai opponents":"AI ellenfelek","art style":"Vizuális stílus",difficulty:"Nehézség","unlock run":"Kör feloldása",wave:"Hullám",classic:"Klasszikus",rounds:"Körök száma","round count":"Körök száma",time:"Időkorlát",duration:"Időtartam",speed:"Sebesség",teams:"Csapatok","team mode":"Csapatmód",map:"Pálya",arena:"Aréna","score limit":"Célpontszám",points:"Pontszám",goal:"Cél",category:"Kategória",categories:"Kategóriák",language:"Nyelv",weapons:"Fegyverek","friendly fire":"Baráti tűz",bots:"Botok",ai:"Botok",preset:"Előbeállítás",variant:"Változat",fast:"Gyors",normal:"Normál",hard:"Nehéz",easy:"Könnyű",short:"Rövid",medium:"Közepes",long:"Hosszú",standard:"Normál",chaos:"Káosz",random:"Véletlenszerű",all:"Mind",none:"Nincs",off:"Ki",on:"Be",ready:"Kész",confirm:"Megerősítés",start:"Indítás"};function ze(e){const t=String(e??"").trim();if(!t)return"";const n=t.toLowerCase();return pt[n]?pt[n]:t}function Bt(e){var n;const t=((n=e.visual)==null?void 0:n.accent)??"#F59E0B";return`--tile-accent:${T(t)};--tile-tint:color-mix(in srgb, ${T(t)} 18%, var(--surface));`}function Bn(e,t){var a,r;const n=Ht(e),o=rt(e);return`
    <button type="button" class="opl-tile" style="${Bt(e)}"
            data-action="select-game" data-game-id="${T(e.id)}"
            aria-label="${T(o)}">
      <span class="opl-tile-art">${Gt((a=e.visual)==null?void 0:a.icon,(r=e.visual)==null?void 0:r.iconPath,40)}</span>
      <span class="opl-tile-body">
        ${n?`<span class="opl-tile-eyebrow">${T(n)}</span>`:""}
        <span class="opl-tile-name">${T(o)}</span>
        <span class="opl-tile-meta">${Se("users",13)}${e.minPlayers}–${e.maxPlayers}</span>
      </span>
    </button>
  `}function Vn(e,t,n,o){const a=String(t),r=e.options.map(l=>`
        <button type="button" class="opl-option"
                aria-pressed="${l.id===a?"true":"false"}"
                ${n?"disabled":""}
                data-action="setup-select"
                data-action-key="${T(e.actionKey??e.id)}"
                data-value="${T(l.id)}">
          ${T(ze(l.label))}
        </button>`).join("");return`
    <div class="opl-field">
      <p class="opl-field-label">${T(ze(e.label))}</p>
      <div class="opl-options">${r}</div>
    </div>
  `}function qn(e,t,n){const o=String(t)===e.onValue,a=o?e.offValue:e.onValue;return`
    <button type="button" class="opl-toggle" aria-pressed="${o?"true":"false"}"
            ${n?"disabled":""}
            data-action="setup-select"
            data-action-key="${T(e.actionKey??e.id)}"
            data-value="${T(a)}"
            ${e.description?`title="${T(e.description)}"`:""}>
      <span class="opl-toggle-box" aria-hidden="true">✓</span>
      <span class="opl-toggle-text">${T(ze(e.label))}</span>
    </button>
  `}function Fn(e,t,n){const o=typeof t=="number"?t:Number(t),a=Number.isFinite(o)?o:e.defaultValue,r=T(e.actionKey??e.id),l=(d,m,u)=>`
    <button type="button" ${u||n?"disabled":""}
            data-action="setup-number" data-action-key="${r}"
            data-value="${a+d}" aria-label="${T(e.label)} ${m}">${m}</button>`;return`
    <div class="opl-field">
      <p class="opl-field-label">${T(ze(e.label))}</p>
      <div class="opl-stepper">
        ${l(-e.step,"−",a-e.step<e.min)}
        <output>${a}</output>
        ${l(e.step,"+",a+e.step>e.max)}
      </div>
    </div>
  `}function Nn(e,t,n,o){const a=e.lobbySetup;if(!a)return"";const r=a.fields.filter(f=>on(f,a.fields,t)),l=f=>{const b=t[f.settingKey??f.id]??f.defaultValue;return f.kind==="select"?Vn(f,b,n):f.kind==="toggle"?qn(f,b,n):Fn(f,b,n)},d=[];for(const f of r){const b=f.group??null,g=d[d.length-1],z=b!==null?d.find(w=>w.title===b):(g==null?void 0:g.title)===null?g:void 0;if(z){z.html.push(l(f));continue}d.push({title:b,html:[l(f)]})}const m=d.map(f=>f.title===null?f.html.join(""):`
        <div class="opl-group">
          <p class="opl-group-title">${T(ze(f.title))}</p>
          <div class="opl-group-body">${f.html.join("")}</div>
        </div>
      `).join(""),u=a.confirmation,y=u?t[u.settingKey]===!0:!1,i=u?`<div class="opl-field">
         <div class="opl-options">
           <button type="button" class="opl-option" aria-pressed="${y?"true":"false"}"
                   ${n?"disabled":""}
                   data-action="setup-confirm" data-action-type="${T(u.actionType)}">
             ${T(ze(u.label??"Indítás feloldása"))}
           </button>
         </div>
       </div>`:"",c=e.playerSetup,v=(c==null?void 0:c.kind)==="choice"&&c.assignment==="balanced-random"?`<button type="button" class="opl-option" data-action="setup-confirm" data-action-type="shuffle-player-setup" ${n?"disabled":""}>${T(c.shuffleLabel??te(o).shuffleTeams)}</button>`:"";return m+v+i}function Kn(e,t,n,o){return e?On(e,t,n,o):""}function On(e,t,n,o){var r,l;const a=te(n);return`
    <section class="opl-open-card" style="${Bt(e)}">
      <div class="opl-setup">
        <div class="opl-setup-head">
          <span class="opl-setup-badge">${Gt((r=e.visual)==null?void 0:r.icon,(l=e.visual)==null?void 0:l.iconPath,30)}</span>
          <div class="opl-setup-title">
            <p class="opl-tile-eyebrow">${T(Ht(e)||a.shellSetupKicker)}</p>
            <p class="opl-tile-name" style="font-size:19px;min-height:0">${T(rt(e))}</p>
          </div>
          <button type="button" class="opl-back" data-action="back">
            ${Se("back",15)}${T(a.shellBackToCatalog)}
          </button>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
          <button type="button" data-action="open-solo-controller" class="opl-solo-btn" style="margin-top:0;flex:1;min-width:220px;padding:12px 18px;font-size:14px;">🤖 1 játékos próba (Azonnali indítás)</button>
        </div>
        ${Nn(e,t,o,n)}
      </div>
    </section>
  `}function Dn(e){return e.games.map(t=>Bn(t)).join("")}function Wn(e){const t=e.trim().split(/\s+/).filter(Boolean);return t.length===0?"?":t.length===1?t[0].slice(0,2).toUpperCase():(t[0][0]+t[1][0]).toUpperCase()}function _n(e){const t=e.replace("#",""),n=t.length===3?t.split("").map(l=>l+l).join(""):t,o=Number.parseInt(n,16);if(!Number.isFinite(o)||n.length!==6)return"#ffffff";const a=[o>>16&255,o>>8&255,o&255].map(l=>{const d=l/255;return d<=.03928?d/12.92:((d+.055)/1.055)**2.4});return .2126*a[0]+.7152*a[1]+.0722*a[2]>.45?"#1d1d1b":"#ffffff"}function Un(e,t){const n=te(t.language),o=[];e.id===t.hostControlHolderId&&o.push(`<span class="opl-badge opl-badge-crown" title="${T(n.hostControlDelegatedTitle)}">${Se("crown",16)}</span>`),e.id===t.hostControlRequestId&&o.push(`<span class="opl-badge opl-badge-phone" title="${T(n.hostControlRequestTitle)}">${Se("phone",16)}</span>`),e.isReady&&o.push(`<span class="opl-badge opl-badge-ready" title="${T(n.ready)}">${Se("check",16,2.1)}</span>`);const a=t.canKick?`<button type="button" class="opl-kick" data-action="kick" data-player-id="${T(e.id)}" aria-label="${T(n.kickPlayer(e.name))}">${Se("kick",17)}</button>`:"",r=e.selectedCharacterName?`<span class="opl-field-hint" style="display:block;font-size:11px">${T(e.selectedCharacterName)}</span>`:"";return`
    <div class="opl-player${e.connected?"":" is-offline"}">
      <span class="opl-avatar" style="background:${T(e.color)};color:${_n(e.color)}">${e.avatar?`<img src="${T(e.avatar)}" alt="" width="30" height="30" style="border-radius:50%;object-fit:cover" />`:T(Wn(e.name))}</span>
      <span class="opl-player-name">${T(e.name)}${r}</span>
      ${o.join("")}
      ${a}
    </div>
  `}function Jn(e){const t=te(e.language),n=e.qrDataUrl?`<img class="opl-qr" src="${e.qrDataUrl}" alt="${T(t.scanQr)}" />`:"";return`
    <div class="opl-room-card">
      <p class="opl-room-label">${T(t.roomPrefix)}</p>
      <p class="opl-room-code">${T(e.roomCode)}</p>
      ${n}
      <button type="button" data-action="open-solo-controller" class="opl-solo-btn">📱 1 fős próba (Kontroller)</button>
      <div style="display:flex;gap:6px;margin-top:8px;">
        <button type="button" data-action="add-bot" style="flex:1;padding:6px 8px;border-radius:9px;border:1px solid rgba(56,189,248,0.45);background:rgba(56,189,248,0.14);color:#7dd3fc;font-weight:800;font-size:11px;cursor:pointer;">+1 Bot</button>
        <button type="button" data-action="shuffle-teams" style="flex:1;padding:6px 8px;border-radius:9px;border:1px solid rgba(250,204,21,0.45);background:rgba(250,204,21,0.14);color:#fde047;font-weight:800;font-size:11px;cursor:pointer;">🎲 Csapatok</button>
        <button type="button" data-action="clear-bots" style="flex:1;padding:6px 8px;border-radius:9px;border:1px solid rgba(239,68,68,0.45);background:rgba(239,68,68,0.14);color:#fca5a5;font-weight:800;font-size:11px;cursor:pointer;">🤖 Törlés</button>
      </div>
    </div>
  `}function Qn(e){const t=te(e.language);return e.players.length===0?`<div class="opl-roster-empty">${T(t.shellRosterEmpty)}</div>`:e.players.map(n=>Un(n,e)).join("")}const qe="data-opl-shell",Qe="opl:open-host-controls",Ze="opl:toggle-fullscreen",mt={head:"",catalog:"",room:"",roster:"",action:""};function Zn(e){return[e.id,e.name,e.avatar??"",e.color,e.isReady?"1":"0",e.connected?"1":"0",e.selectedCharacterName??""].join(":")}function Yn(e,t){var o;const n=e.room;return{roomCode:(n==null?void 0:n.code)??"----",joinUrl:(n==null?void 0:n.joinUrl)??"",qrDataUrl:t,players:(n==null?void 0:n.players)??[],language:(n==null?void 0:n.language)??e.preferredLanguage,canKick:Rt(n),hostControlHolderId:(n==null?void 0:n.hostControl.holderPlayerId)??null,hostControlRequestId:((o=n==null?void 0:n.hostControl.pendingRequest)==null?void 0:o.playerId)??null}}function ht(e,t){const n=te(t),o=e.room,a=(o==null?void 0:o.players)??[],r=o==null?void 0:o.availableGames.find(m=>m.id===o.selectedGameId);if(Te(o))return{label:n.shellRoundRunning,icon:"play",enabled:!1,note:null};if(!r)return{label:n.shellStartRound,icon:"play",enabled:!1,note:n.noActiveGameSelectLine};const d=an(r,o==null?void 0:o.selectedGameSettings)-a.length;if(d>0)return{label:n.shellStartRound,icon:"play",enabled:!1,note:n.shellNeedsPlayers(d)};if(An(r)){const m=a.filter(u=>u.isReady).length;return{label:n.shellReadyCount(m,a.length),icon:"check",enabled:!1,note:n.autoReadyLine}}return{label:n.shellStartRound,icon:"play",enabled:!0,note:null}}function Xn(e){var pe;jn();const t=document.createElement("div");t.className="opl-shell",t.hidden=!0,t.innerHTML=`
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
  `,document.body.appendChild(n);const o=document.createElement("button");o.type="button",o.className="opl-solo-fab",o.hidden=!0,o.textContent="📱 Kontroller",document.body.appendChild(o);const a={"magic-arena":{title:"🧙 Magic Arena — Súgó",steps:["1. Válassz egy akciót (pl. Mozgás, Ütés vagy Varázslat) a kontrolleren!","2. Koppints a cél-hatszögre a kis térképen (ha célpont kell hozzá).","3. Tervezd meg mind a 4 lépést, majd nyomd meg a KÉSZ gombot!"]},"arena-survivor":{title:"⚔️ Aréna Túlélő — Súgó",steps:["1. Mozogj a pályán ujjhúzással, koppintással vagy WASD/Nyilakkal.","2. A hős automatikusan lő — gyűjtsd az XP drágaköveket és aranyat!","3. Szintlépésnél válassz új fegyvert vagy fejlesztést a kontrolleren."]},"drift-racer":{title:"🏎️ Drift Verseny — Súgó",steps:["1. Kormányozz a csúszkával vagy A/D (◀ ▶) billentyűkkel — az auto-gáz segít!","2. Kanyarban tartsd nyomva a Drift (Shift) gombot a turbófeltöltéshez!","3. A felvett tárgyakat a Tárgy (Space) gombbal lőheted ki."]},"light-trails":{title:"🏍️ Fénycsík Aréna — Súgó",steps:["1. A motor folyamatosan halad előre — ne ütközz falnak vagy fénycsíknak!","2. Érintsd meg a pálya bal vagy jobb oldalát (vagy használd a ◀ ▶ gombokat) a kanyarodáshoz!","3. Gyűjts gyorsító és fázis-átlépő bónuszokat a túléléshez."]},"air-hockey":{title:"🏒 Léghoki — Súgó",steps:["1. Húzd az ujjad a pályán (vagy a kontrolleren) az ütő mozgatásához!","2. Védd a saját kapudat, és lődd be a korongot az ellenfél kapujába!","3. Elsőként 5 gólt elérő játékos nyeri a kört."]},"minions-td":{title:"🏰 Toronyvédelem — Súgó",steps:["1. A kontrolleren válassz tornyot, és helyezd le az út menti szabad helyekre!","2. Fejleszd a tornyokat aranyból a hullámok között.","3. Állítsd meg a szörnyhullámokat, mielőtt elérik a várat!"]},schattenjagd:{title:"🕵️ Árnyékvadászat — Súgó",steps:["1. A Nyomozók célja bekeríteni Mr. X-et; Mr. X célja elmenekülni.","2. Lépj a szomszédos csomópontokra közlekedési jegyekkel (taxi/busz/metró)!","3. Minden 3., 8., 13. körben Mr. X helyzete láthatóvá válik."]},"dungeon-party":{title:"🗝️ Kazamata Kaland — Súgó",steps:["1. Minden körben válassz akciót (Harc, Zsákmány, Segítség vagy Képesség)!","2. Ha akciókártyát kapsz, kijátszhatod a társak segítésére vagy akadályozására.","3. Győzzétek le a főellenséget és gyűjtsetek minél több hírnevet!"]},"dungeon-guild":{title:"🛡️ Kazamata Céh — Súgó",steps:["1. Nyisd ki az ajtót a körödben, és harcolj a szörnyekkel vagy gyűjts kincset!","2. Használd a felszerelés- és trükk-kártyáidat a harci erő növeléséhez.","3. Aki először eléri a 10. szintet, megnyeri a játékot!"]},"card-table":{title:"🃏 Kártyaasztal — Súgó",steps:["1. Válaszd ki a kártyajátékot és figyelj a sorodra!","2. A kezedben lévő játszható lapokra koppintva tudsz dobni vagy hívni.","3. Kövesd a fenti állapotjelzőt, hogy mikor ki következik."]},imposter:{title:"🎭 Imposztor — Súgó",steps:["1. A legénység látja a titkos szót, az Imposztor csak egy tippet kap!","2. Adjatok rövid, egyszavas utalásokat a kontrolleren, de ne áruljátok el túl könnyen!","3. A végén szavazzatok arra, ki volt az Imposztor!"]},buzzwort:{title:"💬 Tabu — Súgó",steps:["1. A magyarázó írja körül a képernyőn látható főszót!","2. Tilos kimondani a pirossal jelölt tiltott szavakat!","3. Aki kitalálja, koppints a nevére a pontszerzéshez!"]},pantomime:{title:"🎭 Mutogatás — Súgó",steps:["1. A soron következő játékos némán eljátssza a titkos feladványt!","2. A többiek hangosan találgatnak.","3. Találat esetén koppints a kitaláló nevére a kontrolleren!"]},"studenten-activity":{title:"🎨 Activity Plusz — Súgó",steps:["1. Hajtsd végre a feladatot (Rajz / Mutogatás / Körülírás) az idő lejárta előtt!","2. Rajzolásnál használd az ujjad a rajztáblán.","3. Sikeres találatnál kattints a Kitaláltuk gombra!"]}},r=document.createElement("div");r.className="opl-help-wrap",r.hidden=!0,r.innerHTML=`
    <button type="button" class="opl-help-btn">❓ Súgó</button>
    <div class="opl-help-card">
      <div class="opl-help-head">
        <span class="opl-help-title">Súgó</span>
        <button type="button" class="opl-help-close">✕ Értem</button>
      </div>
      <div class="opl-help-body"></div>
    </div>
  `,document.body.appendChild(r);const l=r.querySelector(".opl-help-btn"),d=r.querySelector(".opl-help-card"),m=r.querySelector(".opl-help-title"),u=r.querySelector(".opl-help-body");let y=!0,i="";const c=()=>{d.style.display=y?"grid":"none"};l.addEventListener("click",()=>{y=!y,c()}),(pe=r.querySelector(".opl-help-close"))==null||pe.addEventListener("click",()=>{y=!1,c()});const v=n.querySelector('[data-section="solo-frame"]'),f=p=>{const x=p.detail;x&&v.contentWindow&&v.contentWindow.postMessage({type:"partybox:solo-input",input:x},window.location.origin)},b=p=>{p.origin!==window.location.origin||!p.data||typeof p.data!="object"||p.data.type==="partybox:solo-ready"&&typeof p.data.playerId=="string"&&(window.__OPL_SOLO_PLAYER_ID__=p.data.playerId)};window.addEventListener("opl:solo-input",f),window.addEventListener("message",b);let g=!1,z=!1,w=!1,L="";const S=p=>{var V,W,K,G,X,ie,re,H,ee;const x=e.getState(),A=(V=x.room)==null?void 0:V.joinUrl;if(!A)return;if(p!==void 0?p:n.hidden){z=!0,g=!0;const _=(W=x.room)==null?void 0:W.availableGames.find(se=>{var Le;return se.id===((Le=x.room)==null?void 0:Le.selectedGameId)}),le=(((K=x.room)==null?void 0:K.players)??[]).some(se=>!se.id.startsWith("bot_")),be=_&&_.minPlayers>1?Math.max(1,_.minPlayers-(le?0:1)):0;_&&be>0&&(((G=x.room)==null?void 0:G.players.length)??0)<be&&e.addBots({targetTotal:be});const Ae=(X=_==null?void 0:_.lobbySetup)==null?void 0:X.confirmation;_&&Ae&&((re=(ie=x.room)==null?void 0:ie.selectedGameSettings)==null?void 0:re[Ae.settingKey])!==!0&&e.sendGameHostAction(_.id,{type:Ae.actionType});let ve=A;try{const se=new URL(A,window.location.origin);se.searchParams.set("room",((H=x.room)==null?void 0:H.code)??""),se.searchParams.set("solo","1"),se.searchParams.set("lang","en");const Le=se.hash?se.hash.includes("solo=1")?se.hash:`${se.hash}&solo=1`:`#join?room=${encodeURIComponent(((ee=x.room)==null?void 0:ee.code)??"")}&lang=en&solo=1`;ve=`${window.location.origin}${se.pathname}${se.search}${Le}`}catch{}v.src!==ve&&(v.src=ve),n.hidden=!1,o.hidden=!0,t.classList.add("opl-solo-open")}else n.hidden=!0,o.hidden=!e.getState().room,t.classList.remove("opl-solo-open")};o.addEventListener("click",()=>S(!0)),n.addEventListener("click",p=>{var A,$;const x=(A=p.target)==null?void 0:A.closest("[data-action]");if(x){if(x.dataset.action==="close-solo-controller")g=!1,S(!1);else if(x.dataset.action==="solo-exit-game")g=!1,S(!1),e.returnToGameSelection();else if(x.dataset.action==="solo-start-round")e.startRound();else if(x.dataset.action==="popout-solo-controller"){const V=($=e.getState().room)==null?void 0:$.joinUrl;V&&window.open(V,"partybox_solo_ctrl","width=430,height=780")}}});const R=p=>t.querySelector(`[data-section="${p}"]`),P={kicker:R("kicker"),title:R("title"),open:R("open"),catalog:R("catalog"),room:R("room"),rosterLabel:R("roster-label"),roster:R("roster"),start:R("start"),note:R("note")},F={catalog:t.querySelector('[data-dock="catalog"]'),fullscreen:t.querySelector('[data-dock="fullscreen"]'),settings:t.querySelector('[data-dock="settings"]')};function U(p,x){const A={catalog:p.shellBackToCatalog,fullscreen:document.fullscreenElement?p.exitFullscreen:p.fullscreen,settings:p.shellSetupKicker};for(const[$,V]of Object.entries(A))F[$].setAttribute("aria-label",V),F[$].title=V}let B={...mt},ne=null,D=null,Q=null,J=!1,C=!1;function M(p){!p||p===Q||(Q=p,at.toDataURL(p,{margin:1,width:264,errorCorrectionLevel:"M",color:{dark:$e.light.color.text,light:$e.light.color.surfaceRaised}}).then(x=>{C||Q!==p||(D=x,B.room="",I(e.getState()))}).catch(()=>{Q===p&&(Q=null)}))}function I(p){const x=p.room;if(!x)return;const A=x.language??p.preferredLanguage,$=te(A),V=it(x.theme);U($),V!==ne&&(hn(t,V),ne=V);const W=x.availableGames.find(le=>le.id===x.selectedGameId),K=Yn(p,D),G=ht(p,A),X=Te(x);M(x.joinUrl);const ie=`${A}:${(W==null?void 0:W.displayName)??""}`;ie!==B.head&&(B.head=ie,P.kicker.textContent=W?$.shellSetupKicker:$.shellKicker,P.title.textContent=W?rt(W):$.shellTitle);const re=[A,x.selectedGameId??"",X?"1":"0",x.availableGames.map(le=>le.id).join(","),JSON.stringify(x.selectedGameSettings??{})].join("|");re!==B.catalog&&(B.catalog=re,P.open.innerHTML=Kn(W,x.selectedGameSettings??{},A,X),P.catalog.hidden=!!W,P.catalog.innerHTML=W?"":Dn({games:x.availableGames,selectedGameId:x.selectedGameId,settings:x.selectedGameSettings??{}}));const H=`${x.code}|${D?"1":"0"}|${A}`;H!==B.room&&(B.room=H,P.room.innerHTML=Jn(K));const ee=[A,K.canKick?"1":"0",K.hostControlHolderId??"",K.hostControlRequestId??"",x.players.map(Zn).join(";")].join("|");ee!==B.roster&&(B.roster=ee,P.rosterLabel.innerHTML=`<span>${T($.players)}</span><span>${x.players.length}</span>`,P.roster.innerHTML=Qn(K));const _=`${G.label}|${G.enabled?"1":"0"}|${G.note??""}|${p.error??""}`;if(_!==B.action){B.action=_,P.start.innerHTML=`${Se(G.icon,18)}<span>${T(G.label)}</span>`,P.start.disabled=!G.enabled;const le=p.error??G.note;P.note.textContent=le??"",P.note.classList.toggle("is-error",!!p.error),P.note.style.display=le?"block":"none"}}function Y(p){p!==J&&(J=p,t.hidden=!p,document.documentElement.setAttribute(qe,p?"on":"off"),p||(B={...mt},ne=null))}t.addEventListener("click",p=>{var W,K;const x=p.target,A=x==null?void 0:x.closest("[data-action]");if(!A)return;const $=e.getState(),V=((W=$.room)==null?void 0:W.selectedGameId)??null;switch(A.dataset.action){case"select-game":{const G=A.dataset.gameId;G&&e.selectGame(G);break}case"back":e.returnToGameSelection();break;case"start-round":e.startRound();break;case"open-solo-controller":S();break;case"add-bot":e.addBots({count:1});break;case"clear-bots":e.clearBots();break;case"shuffle-teams":e.shuffleTeams();break;case"kick":{const G=A.dataset.playerId;G&&e.kickPlayer(G);break}case"setup-select":case"setup-number":{const G=A.dataset.actionKey,X=A.dataset.value;if(V&&G&&X!==void 0){const ie=A.dataset.action==="setup-number"?Number(X):X;e.sendGameHostAction(V,{type:"configure-lobby",[G]:ie})}break}case"setup-confirm":{const G=A.dataset.actionType;V&&G&&e.sendGameHostAction(V,{type:G});break}case"show-catalog":e.returnToGameSelection();break;case"toggle-theme":e.setTheme(it((K=$.room)==null?void 0:K.theme)==="dark"?"light":"dark");break;case"open-settings":window.dispatchEvent(new CustomEvent(Qe));break;case"toggle-fullscreen":window.dispatchEvent(new CustomEvent(Ze));break}});const oe=p=>{var $;if(!J||p.metaKey||p.ctrlKey||p.altKey)return;const x=document.activeElement;if(x instanceof HTMLInputElement||x instanceof HTMLTextAreaElement)return;if(p.code==="Space"){p.preventDefault(),e.startRound();return}const A=/^Digit([1-9])$/.exec(p.code);if(A){const V=($=e.getState().room)==null?void 0:$.availableGames[Number(A[1])-1];V&&e.selectGame(V.id)}};window.addEventListener("keydown",oe);const ae=()=>{J&&I(e.getState())};document.addEventListener("fullscreenchange",ae);const N=new URLSearchParams(window.location.search).get("mode");let he=!1;const ge=e.subscribe(p=>{var W,K,G,X,ie,re;if(C)return;Y(eo(p)),o.hidden=!p.room||!n.hidden||J;const x=String(((W=p.game)==null?void 0:W.phase)??((G=(K=p.room)==null?void 0:K.currentRound)==null?void 0:G.phase)??""),A=x==="result"||x==="scoreboard"||x==="finished";if(o.textContent=A?"🛒 Bolt / Tovább":"📱 Kontroller",x!==L&&(L=x,(z||N==="solo")&&!J&&(A&&n.hidden?(w=!0,S(!0)):(x==="playing"||x==="countdown")&&w&&(w=!1,S(!1)))),N==="solo"&&!he&&((X=p.room)!=null&&X.code)&&((ie=p.room)!=null&&ie.selectedGameId)&&!Te(p.room)){he=!0;const H=p.room.availableGames.find(ee=>{var _;return ee.id===((_=p.room)==null?void 0:_.selectedGameId)});(H==null?void 0:H.id)==="studenten-activity"&&e.sendGameHostAction(H.id,{type:"configure-lobby",mode:"solo"}),H!=null&&H.lobbyConfirmation&&!H.lobbyConfirmation.confirmed&&e.sendGameHostAction(H.id,{type:"confirm-lobby"}),S(!0)}g&&!n.hidden&&p.room&&!Te(p.room)&&(p.room.players??[]).some(H=>!H.id.startsWith("bot_")&&!H.id.startsWith("bot-"))&&ht(p,p.room.language??p.preferredLanguage).enabled&&(g=!1,e.startRound());const $=((re=p.room)==null?void 0:re.selectedGameId)??"";if(!!(p.room&&p.game&&p.game.phase!=="idle"&&$&&$!=="chaos-kommando"&&a[$])){const H=a[$];i!==$&&(i=$,y=!0,m.textContent=H.title,u.innerHTML=H.steps.map(ee=>`<div>${T(ee)}</div>`).join(""),c()),r.hidden=!1}else r.hidden=!0,i="";J&&I(p)});return()=>{C=!0,ge(),window.removeEventListener("keydown",oe),window.removeEventListener("opl:solo-input",f),window.removeEventListener("message",b),document.removeEventListener("fullscreenchange",ae),document.documentElement.removeAttribute(qe),n.remove(),o.remove(),r.remove(),t.remove()}}function eo(e){return jt(e).kind==="shell"}function gt(e){return!!(e.fullscreenElement??e.webkitFullscreenElement)}async function to(e){const t=e.documentElement;if(typeof t.requestFullscreen=="function"){await t.requestFullscreen();return}typeof t.webkitRequestFullscreen=="function"&&await t.webkitRequestFullscreen()}async function no(e){if(typeof e.exitFullscreen=="function"){await e.exitFullscreen();return}typeof e.webkitExitFullscreen=="function"&&await e.webkitExitFullscreen()}function oo(e){const t=document,n=document.createElement("div");Re(n),ue(n,{position:"fixed",right:k.offset.edge,bottom:`calc(${k.offset.dockBottom} + 64px)`,zIndex:k.zIndex.dock,pointerEvents:"auto",display:"flex",flexDirection:"column",alignItems:"center",gap:"10px",justifyContent:"center"});const a=zt("Vollbild",`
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
  `);n.appendChild(a),document.body.appendChild(n);function r(){var f;const i=e.getState(),c=te(((f=i.room)==null?void 0:f.language)??i.preferredLanguage),v=gt(t);Lt(a,{active:v,label:v?`${c.exitFullscreen} (F)`:`${c.fullscreen} (F)`})}function l(){const i=document.documentElement.getAttribute(qe)==="on";n.style.display=i?"none":"flex"}async function d(){try{if(gt(t)){await no(t);return}await to(t)}catch{r()}}function m(i){if(i.repeat)return;const c=i.target,v=c==null?void 0:c.tagName,f=v==="INPUT"||v==="TEXTAREA"||v==="SELECT"||(c==null?void 0:c.isContentEditable)===!0,b=i.key.toLowerCase();if(!f){if(b==="f"){i.preventDefault(),d();return}if(b==="g"){if(!e.getState().room)return;i.preventDefault(),e.returnToGameSelection();return}}}a.addEventListener("click",i=>{i.currentTarget.blur(),d()}),t.addEventListener("fullscreenchange",r),t.addEventListener("webkitfullscreenchange",r),window.addEventListener("keydown",m);const u=()=>{d()};window.addEventListener(Ze,u);const y=e.subscribe(()=>{r(),l()});return r(),l(),()=>{t.removeEventListener("fullscreenchange",r),t.removeEventListener("webkitfullscreenchange",r),window.removeEventListener("keydown",m),window.removeEventListener(Ze,u),y(),n.remove()}}function ao(){var y;if(typeof window>"u"||typeof document>"u"||typeof navigator>"u")return()=>{};const e=navigator;if(!((y=e.wakeLock)!=null&&y.request))return()=>{};let t=!0,n=null,o=!1;const a=()=>{n==null||n.removeEventListener("release",a),n=null,t&&document.visibilityState==="visible"&&window.setTimeout(()=>{l()},1e3)},r=()=>{if(!n)return;const i=n;n=null,i.removeEventListener("release",a),i.release().catch(()=>{})},l=async()=>{if(!(!t||document.visibilityState!=="visible"||n||o)){o=!0;try{const i=await e.wakeLock.request("screen");if(!t||document.visibilityState!=="visible"){i.release().catch(()=>{});return}n=i,n.addEventListener("release",a)}catch{n=null}finally{o=!1}}},d=()=>{document.visibilityState==="visible"&&l()},m=()=>{n||l()};l(),document.addEventListener("visibilitychange",d),window.addEventListener("pointerdown",m,{passive:!0}),window.addEventListener("touchstart",m,{passive:!0}),window.addEventListener("keydown",m),window.addEventListener("focus",m),window.addEventListener("pageshow",m);const u=window.setInterval(m,3e4);return()=>{t=!1,document.removeEventListener("visibilitychange",d),window.removeEventListener("pointerdown",m),window.removeEventListener("touchstart",m),window.removeEventListener("keydown",m),window.removeEventListener("focus",m),window.removeEventListener("pageshow",m),window.clearInterval(u),r()}}function ro(e){const t=document.createElement("div");t.setAttribute("role","status"),t.setAttribute("aria-live","polite"),t.style.cssText="position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:10000;padding:10px 20px;border-radius:999px;background:rgba(15,23,42,0.95);border:1px solid rgba(245,158,11,0.55);color:#fde68a;text-align:center;font:700 14px Inter,system-ui,sans-serif;box-shadow:0 12px 32px rgba(0,0,0,0.55);pointer-events:none",document.body.append(t);const n=e.subscribe(o=>{t.hidden=o.connected||!o.room,t.textContent=te(o.preferredLanguage).reconnectingToRoom});return()=>{n(),t.remove()}}const Vt="open-party-lab.host-sound-effects-volume",Ye=1,qt=new WeakSet,Ee=new Set;let Ke=null;function Ft(e){return Number.isFinite(e)?Math.max(0,Math.min(1,e)):Ye}function Nt(){if(typeof window>"u"||typeof window.localStorage>"u")return Ye;const e=window.localStorage.getItem(Vt);return e===null?Ye:Ft(Number(e))}function lo(e){qt.add(e)}function so(){if(typeof AudioNode>"u"||Ke)return;Ke=AudioNode.prototype.connect;const e=Ke,t=function(n,...o){const a=this.context;if(n!==a.destination||qt.has(a)||typeof OfflineAudioContext<"u"&&a instanceof OfflineAudioContext)return Reflect.apply(e,this,[n,...o]);let r;for(const l of Ee)if(l.context===a){r=l.gain;break}return r||(r=a.createGain(),r.gain.value=Nt(),Ee.add({context:a,gain:r}),Reflect.apply(e,r,[a.destination]),a.addEventListener("statechange",()=>{if(a.state==="closed")for(const l of Ee)l.context===a&&Ee.delete(l)})),Reflect.apply(e,this,[r,...o]),n};AudioNode.prototype.connect=t}function io(e){const t=Ft(e);typeof window<"u"&&typeof window.localStorage<"u"&&window.localStorage.setItem(Vt,String(t));for(const n of Ee){if(n.context.state==="closed"){Ee.delete(n);continue}const o=n.context.currentTime;n.gain.gain.cancelScheduledValues(o),n.gain.gain.setTargetAtTime(t,o,.02)}return t}function Kt(e){var n,o;const t=(n=e.room)==null?void 0:n.selectedGameId;return t?(o=e.room)==null?void 0:o.availableGames.find(a=>a.id===t):void 0}function co(e){var t;return rn((t=Kt(e))==null?void 0:t.hostChrome)}const Ot="lobby",lt="default",ft=["pointerdown","keydown","touchstart"];function Xe(e,t){return{...e,bpm:t.bpm??110,rootMidi:t.rootMidi??52,masterGain:t.masterGain??.16}}const Fe={calmFocus:{bars:64,legato:!0,leadPattern:[0,null,null,null,null,null,7,null,null,null,null,null,4,null,null,null,2,null,null,null,null,null,null,null,7,null,null,null,null,null,null,null,4,null,null,null,null,null,9,null,null,null,null,null,7,null,null,null,2,null,null,null,null,null,null,null,0,null,null,null,null,null,null,null],bassPattern:[0,null,null,null,null,null,null,null,7,null,null,null,null,null,null,null],padPattern:[0,null,null,null],barProgression:[0,0,5,5,9,9,5,7,0,0,5,5,9,7,5,0,9,9,5,5,0,0,7,7,5,5,0,9,5,7,0,0,0,5,9,7,5,0,5,7,9,5,0,0,5,9,7,7,5,0,9,9,7,5,0,5,9,7,5,0,5,7,0,0],kickPattern:[],snarePattern:[],hatPattern:[],leadWave:"sine",bassWave:"sine",padWave:"sine",padChordIntervals:[0,7,12,16],leadGain:.038,bassGain:.06,padGain:.1,drumGain:0,lowpassHz:1400},calmReveal:{bars:64,legato:!0,leadPattern:[4,null,null,null,7,null,null,null,12,null,null,null,null,null,7,null,9,null,null,null,null,null,7,null,4,null,null,null,null,null,null,null,7,null,null,null,12,null,null,null,14,null,null,null,12,null,null,null,7,null,null,null,null,null,4,null,0,null,null,null,null,null,null,null],bassPattern:[0,null,null,null,null,null,null,null,7,null,null,null,null,null,null,null],padPattern:[0,null,null,null],barProgression:[0,0,5,5,9,9,7,7,5,5,0,0,9,5,7,0,0,9,5,7,0,9,5,7,5,5,0,0,9,7,0,0,5,9,0,7,5,5,9,7,0,5,9,5,0,0,7,7,9,9,5,0,7,5,9,7,5,0,5,9,7,5,0,0],kickPattern:[.2,0,0,0,0,0,0,0,.12,0,0,0,0,0,0,0],snarePattern:[],hatPattern:[],leadWave:"triangle",bassWave:"sine",padWave:"sine",padChordIntervals:[0,7,12,16],leadGain:.035,bassGain:.055,padGain:.085,drumGain:.06,lowpassHz:1750},lobby:{leadPattern:[0,null,7,null,3,null,10,null,7,null,12,null,10,null,7,null],bassPattern:[0,null,null,null,-5,null,null,null,-2,null,null,null,-5,null,null,null],padPattern:[0,null,3,null],barProgression:[0,-5,-2,3],kickPattern:[1,0,0,0,.7,0,0,0,1,0,0,0,.7,0,0,0],snarePattern:[0,0,0,0,0,0,.7,0,0,0,0,0,0,0,.7,0],hatPattern:[.24,0,.18,0,.22,0,.18,0,.24,0,.18,0,.22,0,.18,0],leadWave:"triangle",bassWave:"sine",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.075,bassGain:.1,padGain:.08,drumGain:.16,lowpassHz:2200},battle:{leadPattern:[0,null,3,null,7,null,10,null,12,null,10,null,7,5,3,null],bassPattern:[0,null,0,null,-5,null,-5,null,-2,null,-2,null,-5,null,-5,null],padPattern:[0,null,-2,null],barProgression:[0,-5,-2,-7],kickPattern:[1,0,.45,0,.8,0,.32,0,1,0,.45,0,.8,0,.32,0],snarePattern:[0,0,0,.12,0,0,.7,0,0,0,0,.12,0,0,.78,0],hatPattern:[.18,.14,.18,.14,.2,.14,.18,.14,.18,.14,.18,.14,.2,.14,.18,.14],leadWave:"square",bassWave:"sawtooth",padWave:"triangle",padChordIntervals:[0,7,10],leadGain:.07,bassGain:.12,padGain:.065,drumGain:.18,lowpassHz:2400},frostfire:{leadPattern:[0,null,3,null,7,null,10,null,7,null,12,null,10,null,3,null],bassPattern:[0,null,null,null,-5,null,null,null,-2,null,null,null,-5,null,null,null],padPattern:[0,null,3,null],barProgression:[0,-5,-2,3],kickPattern:[.72,0,0,0,.42,0,0,0,.72,0,0,0,.42,0,0,0],snarePattern:[0,0,0,0,0,0,.34,0,0,0,0,0,0,0,.34,0],hatPattern:[.08,0,.06,0,.1,0,.06,0,.08,0,.06,0,.1,0,.06,0],leadWave:"triangle",bassWave:"sine",padWave:"sine",padChordIntervals:[0,3,7,12],leadGain:.075,bassGain:.12,padGain:.075,drumGain:.11,lowpassHz:1900},chase:{leadPattern:[0,3,7,10,12,10,7,3,0,3,7,10,12,15,10,7],bassPattern:[0,null,-5,null,0,null,-2,null,0,null,-5,null,0,null,-2,null],padPattern:[0,null,7,null],barProgression:[0,-2,-5,-2],kickPattern:[1,0,.5,0,.85,.3,.42,0,1,0,.5,0,.85,.3,.42,0],snarePattern:[0,0,0,.1,0,0,.76,0,0,0,0,.1,0,0,.76,0],hatPattern:[.22,.18,.22,.18,.22,.18,.22,.18,.22,.18,.22,.18,.22,.18,.22,.18],leadWave:"square",bassWave:"triangle",padWave:"sine",padChordIntervals:[0,5,12],leadGain:.075,bassGain:.115,padGain:.05,drumGain:.18,lowpassHz:2800},arcade:{leadPattern:[0,null,7,12,7,null,10,7,0,null,5,7,10,7,5,null],bassPattern:[0,null,null,0,-5,null,null,-5,-2,null,null,-2,-5,null,null,-5],padPattern:[0,7,5,7],barProgression:[0,-5,-2,0],kickPattern:[1,0,.35,0,.8,0,.35,0,1,0,.35,0,.8,0,.35,0],snarePattern:[0,0,0,0,0,0,.8,0,0,0,0,0,0,0,.8,0],hatPattern:[.24,.1,.2,.1,.24,.1,.2,.1,.24,.1,.2,.1,.24,.1,.2,.1],leadWave:"triangle",bassWave:"square",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.08,bassGain:.11,padGain:.05,drumGain:.18,lowpassHz:3e3},mystery:{leadPattern:[0,null,null,7,null,null,3,null,-2,null,null,5,null,null,3,null],bassPattern:[0,null,null,null,-7,null,null,null,-5,null,null,null,-7,null,null,null],padPattern:[0,null,-5,null],barProgression:[0,-7,-5,-2],kickPattern:[.75,0,0,0,.45,0,0,0,.75,0,0,0,.45,0,0,0],snarePattern:[0,0,0,.08,0,0,.5,0,0,0,0,.08,0,0,.55,0],hatPattern:[.1,0,.08,0,.1,0,.08,0,.1,0,.08,0,.1,0,.08,0],leadWave:"sine",bassWave:"triangle",padWave:"triangle",padChordIntervals:[0,6,12],leadGain:.06,bassGain:.095,padGain:.085,drumGain:.12,lowpassHz:1800},gentle:{leadPattern:[0,null,5,null,7,null,9,null,12,null,9,null,7,null,5,null],bassPattern:[0,null,null,null,-5,null,null,null,0,null,null,null,-2,null,null,null],padPattern:[0,null,5,null],barProgression:[0,-5,0,-2],kickPattern:[.55,0,0,0,.4,0,0,0,.55,0,0,0,.4,0,0,0],snarePattern:[0,0,0,.06,0,0,.35,0,0,0,0,.06,0,0,.35,0],hatPattern:[.08,0,.06,0,.08,0,.06,0,.08,0,.06,0,.08,0,.06,0],leadWave:"sine",bassWave:"sine",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.055,bassGain:.08,padGain:.085,drumGain:.1,lowpassHz:2e3},sports:{leadPattern:[0,7,null,10,12,10,null,7,0,7,null,10,12,15,12,10],bassPattern:[0,null,0,null,-5,null,-5,null,0,null,0,null,-2,null,-2,null],padPattern:[0,7,5,10],barProgression:[0,-5,0,-2],kickPattern:[1,0,.3,0,.9,0,.3,0,1,0,.3,0,.9,0,.3,0],snarePattern:[0,0,0,0,0,0,.82,0,0,0,0,0,0,0,.82,0],hatPattern:[.22,.14,.22,.14,.22,.14,.22,.14,.22,.14,.22,.14,.22,.14,.22,.14],leadWave:"square",bassWave:"sawtooth",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.08,bassGain:.12,padGain:.055,drumGain:.19,lowpassHz:3100},kitchen:{leadPattern:[0,null,4,null,7,null,9,null,12,null,9,null,7,null,4,null],bassPattern:[0,null,null,0,-5,null,null,-5,0,null,null,0,-2,null,null,-2],padPattern:[0,null,7,null],barProgression:[0,-5,0,-2],kickPattern:[.9,0,.28,0,.72,0,.28,0,.9,0,.28,0,.72,0,.28,0],snarePattern:[0,0,0,0,0,0,.72,0,0,0,0,0,0,0,.72,0],hatPattern:[.18,.08,.2,.08,.18,.08,.2,.08,.18,.08,.2,.08,.18,.08,.2,.08],leadWave:"triangle",bassWave:"triangle",padWave:"sine",padChordIntervals:[0,7,12],leadGain:.07,bassGain:.1,padGain:.055,drumGain:.16,lowpassHz:2700},western:{leadPattern:[0,null,7,null,10,null,7,null,0,null,5,null,7,null,3,null],bassPattern:[0,null,0,null,-5,null,-5,null,-2,null,-2,null,-5,null,-5,null],padPattern:[0,null,-2,null],barProgression:[0,-5,-2,-5],kickPattern:[.85,0,.22,0,.7,0,.22,0,.85,0,.22,0,.7,0,.22,0],snarePattern:[0,0,0,0,0,0,.65,0,0,0,0,0,0,0,.65,0],hatPattern:[.12,0,.1,0,.12,0,.1,0,.12,0,.1,0,.12,0,.1,0],leadWave:"triangle",bassWave:"sine",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.07,bassGain:.1,padGain:.055,drumGain:.14,lowpassHz:2100},sugarCountry:{bars:16,leadPattern:[0,null,7,12,null,10,7,null,5,null,7,10,null,7,3,null],bassPattern:[0,null,0,null,-5,null,-5,null,-2,null,-2,null,-5,null,-5,null],padPattern:[0,null,7,null],barProgression:[0,-5,-2,-5,3,-2,-5,0],kickPattern:[.82,0,.18,0,.68,0,.16,0,.82,0,.18,0,.68,0,.16,0],snarePattern:[0,0,0,0,0,0,.62,0,0,0,0,0,0,0,.66,0],hatPattern:[.1,0,.08,0,.12,0,.08,0,.1,0,.08,0,.12,0,.08,0],leadWave:"triangle",bassWave:"sine",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.075,bassGain:.095,padGain:.045,drumGain:.13,lowpassHz:2450},strategy:{leadPattern:[0,null,3,null,7,null,12,null,10,null,7,null,5,null,3,null],bassPattern:[0,null,null,null,-5,null,null,null,-2,null,null,null,-5,null,null,null],padPattern:[0,null,-2,null],barProgression:[0,-5,-2,-5],kickPattern:[.72,0,.16,0,.6,0,.16,0,.72,0,.16,0,.6,0,.16,0],snarePattern:[0,0,0,.05,0,0,.48,0,0,0,0,.05,0,0,.48,0],hatPattern:[.1,0,.08,0,.1,0,.08,0,.1,0,.08,0,.1,0,.08,0],leadWave:"triangle",bassWave:"triangle",padWave:"sine",padChordIntervals:[0,7,10],leadGain:.06,bassGain:.1,padGain:.08,drumGain:.13,lowpassHz:2e3}},yt={[Ot]:Xe(Fe.lobby,{bpm:84,rootMidi:52,masterGain:.12}),[lt]:Xe(Fe.lobby,{bpm:96,rootMidi:50,masterGain:.12})},et=new Map;function uo(e){return Fe[e]??Fe.lobby}function tt(e){var m,u;const t=Kt(e),n=(m=e.game)==null?void 0:m.state,o=n&&typeof n=="object"&&"stage"in n&&typeof n.stage=="string"?n.stage:void 0,a=ln(t==null?void 0:t.audio,(u=e.room)==null?void 0:u.selectedGameSettings,o);if(!t||!a)return null;const r=`${t.id}:${a.profile}:${a.bpm??""}:${a.rootMidi??""}:${a.masterGain??""}:${a.crossfadeSeconds??""}`,l=et.get(r);if(l)return{id:r,profile:l};const d=Xe(uo(a.profile),{bpm:a.bpm??100,rootMidi:a.rootMidi??50,masterGain:a.masterGain??.14});return d.crossfadeSeconds=a.crossfadeSeconds,et.set(r,d),{id:r,profile:d}}function bt(e){return yt[e]??et.get(e)??yt[lt]}function vt(e){var t,n;return(t=e.room)!=null&&t.selectedGameId?((n=tt(e))==null?void 0:n.id)??lt:Ot}function Oe(e){return 440*Math.pow(2,(e-69)/12)}function po(e,t=.18){const n=e.createBuffer(1,Math.max(1,Math.ceil(e.sampleRate*t)),e.sampleRate),o=n.getChannelData(0);for(let a=0;a<o.length;a+=1)o[a]=Math.random()*2-1;return n}function De(e,t,n){const o=e.createOscillator(),a=e.createBiquadFilter(),r=e.createStereoPanner(),l=e.createGain(),d=n.attack??.01,m=n.release??.08,u=Math.max(n.time+d,n.time+n.duration-m);o.type=n.wave,o.frequency.setValueAtTime(n.frequency,n.time),a.type="lowpass",a.frequency.setValueAtTime(n.lowpassHz,n.time),r.pan.setValueAtTime(n.pan??0,n.time),l.gain.setValueAtTime(1e-4,n.time),l.gain.linearRampToValueAtTime(n.gain,n.time+d),l.gain.setValueAtTime(n.gain,u),l.gain.exponentialRampToValueAtTime(1e-4,n.time+n.duration),o.connect(a),a.connect(r),r.connect(l),l.connect(t),o.start(n.time),o.stop(n.time+n.duration+.05)}function mo(e,t,n,o){const a=e.createOscillator(),r=e.createGain();a.type="sine",a.frequency.setValueAtTime(150,n),a.frequency.exponentialRampToValueAtTime(42,n+.12),r.gain.setValueAtTime(Math.max(.001,o),n),r.gain.exponentialRampToValueAtTime(1e-4,n+.18),a.connect(r),r.connect(t),a.start(n),a.stop(n+.2)}function We(e,t,n,o){const a=e.createBufferSource(),r=e.createBiquadFilter(),l=e.createStereoPanner(),d=e.createGain();a.buffer=n,r.type="highpass",r.frequency.setValueAtTime(o.highpassHz,o.time),l.pan.setValueAtTime(o.pan??0,o.time),d.gain.setValueAtTime(Math.max(1e-4,o.gain),o.time),d.gain.exponentialRampToValueAtTime(1e-4,o.time+o.duration),a.connect(r),r.connect(l),l.connect(d),d.connect(t),a.start(o.time),a.stop(o.time+o.duration+.02)}async function ho(e){const t=e.bars??8,n=4,o=4,a=n*o,r=t*n*o,l=60/e.bpm/o,d=60/e.bpm,m=l*r,u=44100,y=e.legato?3:0,i=new OfflineAudioContext(2,Math.max(1,Math.ceil((m+y)*u)),u),c=i.createGain(),v=i.createBiquadFilter(),f=i.createDynamicsCompressor(),b=po(i);c.gain.value=e.masterGain,v.type="lowpass",v.frequency.value=e.lowpassHz,f.threshold.value=-18,f.knee.value=14,f.ratio.value=3.2,f.attack.value=.01,f.release.value=.18,c.connect(v),v.connect(f),f.connect(i.destination);for(let L=0;L<t;L+=1){const S=e.barProgression[L%e.barProgression.length]??0,R=L>=t/2;for(let P=0;P<e.padPattern.length;P+=1){const F=e.padPattern[P];if(F==null)continue;const U=(L*n+P)*d;for(const B of e.padChordIntervals)De(i,c,{time:U,duration:d*(e.legato?4.4:R?2.15:1.9),frequency:Oe(e.rootMidi+S+F+B),wave:e.padWave,gain:e.padGain/Math.max(1,e.padChordIntervals.length)*(R?1.08:1),lowpassHz:Math.max(700,e.lowpassHz-900),pan:(B-6)/16,attack:e.legato?.5:.08,release:e.legato?.8:R?.34:.28})}}for(let L=0;L<r;L+=1){const S=L*l,R=L%a,P=Math.floor(L/a),F=e.barProgression[P%e.barProgression.length]??0,U=P>=t/2,B=P===t-1,ne=e.bassPattern[R],D=e.leadPattern[L%e.leadPattern.length],Q=e.kickPattern[R]??0,J=e.snarePattern[R]??0,C=e.hatPattern[R]??0;if(ne!=null){const M=R===0?1.12:1;De(i,c,{time:S,duration:l*(e.legato?7:2.6),frequency:Oe(e.rootMidi-12+F+ne),wave:e.bassWave,gain:e.bassGain*M,lowpassHz:Math.max(420,e.lowpassHz-1150),pan:-.08,attack:.01,release:.12})}if(D!=null){const M=!e.legato&&U&&R%8===0?12:0,I=U&&R>=8?1.08:1;De(i,c,{time:S,duration:l*(e.legato?5:U&&R>=12?2.3:1.8),frequency:Oe(e.rootMidi+12+F+D+M),wave:e.leadWave,gain:e.leadGain*I,lowpassHz:Math.max(1e3,e.lowpassHz+900),pan:(R+P)%2===0?-.12:.12,attack:e.legato?.035:.008,release:e.legato?.45:.1})}Q>0&&mo(i,c,S,e.drumGain*Q*(U?1.04:1)),J>0&&We(i,c,b,{time:S,gain:e.drumGain*J*.7*(U?1.05:1),duration:.13,highpassHz:1600,pan:.06}),C>0&&We(i,c,b,{time:S,gain:e.drumGain*C*.34,duration:.05,highpassHz:4800,pan:-.08}),!e.legato&&B&&R>=12&&R%2===1&&We(i,c,b,{time:S,gain:e.drumGain*.05,duration:.04,highpassHz:5400,pan:.08})}const g=await i.startRendering();if(!y)return g;const z=Math.ceil(m*u),w=i.createBuffer(2,z,u);for(let L=0;L<2;L++){const S=g.getChannelData(L),R=w.getChannelData(L);R.set(S.subarray(0,z));for(let P=z;P<S.length;P++)R[P-z]+=S[P]}return w}class go{constructor(t){q(this,"bufferCache",new Map);q(this,"unsubscribe");q(this,"visibilityHandler",()=>{var t,n;if(document.hidden){(t=this.audioContext)==null||t.suspend();return}this.unlocked&&((n=this.audioContext)==null||n.resume(),this.syncTrack())});q(this,"audioContext",null);q(this,"masterGain",null);q(this,"currentSource",null);q(this,"currentTrackGain",null);q(this,"currentTrackId",null);q(this,"desiredTrackId");q(this,"unlocked",!1);q(this,"disposed",!1);q(this,"unlockCleanup",null);this.client=t,tt(t.getState()),this.desiredTrackId=vt(t.getState()),this.unsubscribe=t.subscribe(n=>{tt(n),this.desiredTrackId=vt(n),this.syncTrack()}),this.unlockCleanup=this.installUnlockListeners(),document.addEventListener("visibilitychange",this.visibilityHandler)}dispose(){var t,n,o,a;this.disposed=!0,this.unsubscribe(),(t=this.unlockCleanup)==null||t.call(this),this.unlockCleanup=null,document.removeEventListener("visibilitychange",this.visibilityHandler),this.currentTrackGain&&this.audioContext&&(this.currentTrackGain.gain.cancelScheduledValues(this.audioContext.currentTime),this.currentTrackGain.gain.setTargetAtTime(1e-4,this.audioContext.currentTime,.05)),(n=this.currentSource)==null||n.stop(),this.currentSource=null,this.currentTrackGain=null,(o=this.masterGain)==null||o.disconnect(),this.masterGain=null,(a=this.audioContext)==null||a.close(),this.audioContext=null}installUnlockListeners(){const t=()=>{this.unlockAudio()};for(const n of ft)window.addEventListener(n,t,{passive:!0});return()=>{for(const n of ft)window.removeEventListener(n,t)}}async unlockAudio(){var n;if(this.disposed||this.unlocked)return;await this.ensureAudioContext().resume(),this.unlocked=!0,(n=this.unlockCleanup)==null||n.call(this),this.unlockCleanup=null,await this.syncTrack()}ensureAudioContext(){return this.audioContext&&this.masterGain?this.audioContext:(this.audioContext=new AudioContext,lo(this.audioContext),this.masterGain=this.audioContext.createGain(),this.masterGain.gain.value=_t(),this.masterGain.connect(this.audioContext.destination),this.audioContext)}applyVolume(t){if(!this.masterGain||!this.audioContext)return;const n=this.audioContext.currentTime;this.masterGain.gain.cancelScheduledValues(n),this.masterGain.gain.setTargetAtTime(t,n,.02)}async syncTrack(){if(!this.unlocked||this.disposed)return;const t=this.ensureAudioContext();if(document.hidden||this.currentTrackId===this.desiredTrackId&&this.currentSource)return;const n=this.desiredTrackId,o=await this.getTrackBuffer(n);if(this.disposed||!this.unlocked||document.hidden||n!==this.desiredTrackId||this.currentTrackId===n&&this.currentSource)return;const a=t.createGain(),r=t.createBufferSource(),l=t.currentTime+.03,d=this.currentSource,m=this.currentTrackGain,u=Math.min(8,Math.max(.1,bt(n).crossfadeSeconds??.45));r.buffer=o,r.loop=!0,a.gain.setValueAtTime(1e-4,t.currentTime),a.gain.linearRampToValueAtTime(1,l+u),r.connect(a),a.connect(this.masterGain),r.onended=()=>{r.disconnect(),a.disconnect()},r.start(l),m&&(m.gain.cancelScheduledValues(t.currentTime),m.gain.setValueAtTime(Math.max(1e-4,m.gain.value||1e-4),t.currentTime),m.gain.linearRampToValueAtTime(1e-4,l+u)),d&&d.stop(l+u+.05),this.currentSource=r,this.currentTrackGain=a,this.currentTrackId=n}getTrackBuffer(t){const n=this.bufferCache.get(t);if(n)return n;const o=bt(t),a=ho(o);return this.bufferCache.set(t,a),a}}const Dt="open-party-lab.host-music-volume",nt=.6;let Pe=null;function Wt(e){return Number.isFinite(e)?Math.max(0,Math.min(1,e)):nt}function _t(){if(typeof window>"u"||typeof window.localStorage>"u")return nt;const e=window.localStorage.getItem(Dt);return e===null?nt:Wt(Number(e))}function fo(e){const t=Wt(e);return typeof window<"u"&&typeof window.localStorage<"u"&&window.localStorage.setItem(Dt,String(t)),Pe==null||Pe.applyVolume(t),t}function yo(e){if(typeof window>"u"||typeof document>"u")return()=>{};const t=new go(e);return Pe=t,()=>{Pe===t&&(Pe=null),t.dispose()}}const bo={boot:"BootScene"};function vo(e,t){var m;const n=new bn(e,"host-router","host-router");let o=null,a=null,r=null;const l=document.createElement("div");l.dataset.hostGameSurface="",Object.assign(l.style,{position:"fixed",inset:"0",display:"none",overflow:"hidden"}),(m=document.getElementById("app"))==null||m.appendChild(l);const d=t.subscribe(u=>{var b,g,z,w,L;const y=performance.now(),i=jt(u),c=i.kind==="game"&&!i.game.mountDom?i.game.sceneKey??null:i.kind==="boot"?bo.boot:null,v=i.kind==="game"&&i.game.mountDom?i.game:null,f=c!==o;(v==null?void 0:v.id)!==a&&(r==null||r(),r=null,l.replaceChildren(),a=(v==null?void 0:v.id)??null,v!=null&&v.mountDom&&(r=v.mountDom(l,t))),l.style.display=v?"block":"none";for(const S of e.scene.getScenes(!0))S.scene.key!==c&&e.scene.stop(S.scene.key);c&&!e.scene.isActive(c)&&e.scene.start(c),o=c,e.canvas.style.visibility=c?"visible":"hidden",n.sample({timingsMs:{route:performance.now()-y},counters:{activeScenes:e.scene.getScenes(!0).length,players:((b=u.room)==null?void 0:b.players.length)??0},tags:{roomCode:((g=u.room)==null?void 0:g.code)??null,gameId:((z=u.room)==null?void 0:z.selectedGameId)??null,phase:((w=u.game)==null?void 0:w.phase)??((L=u.room)==null?void 0:L.lifecycle)??null,sceneKey:v?`dom:${v.id}`:c??"shell"},flags:{sceneChanged:f}})});return()=>{n.clear(),d(),r==null||r(),l.remove()}}const xo={connected:!1,room:null,game:null,scoreboard:null,error:null,preferredLanguage:En(),preferredLobbyScreen:null,sceneOverride:null};function ko(e,t){return!e||e.currentRound?t==="catalog"?"catalog":null:"catalog"}var xt;class wo{constructor(t,n=null){q(this,"listeners",new Set);q(this,"socket");q(this,"state",xo);q(this,"roomRequested",!1);q(this,"autoGameApplied",!1);q(this,"submittedRoundKeys",new Set);q(this,"requestedGameId",typeof window<"u"&&((xt=new URLSearchParams(window.location.search).get("game"))==null?void 0:xt.trim())||null);q(this,"listenersBound",!1);q(this,"notifyScheduled",!1);q(this,"serverClock",new sn);q(this,"stopClockSync");q(this,"themeChanged",!1);this.serverUrl=t,this.requestedRoomCode=n,this.socket=yn(t,{path:"/opl/socket.io",autoConnect:!1,timeout:5e3,reconnection:!0,reconnectionAttempts:1/0,reconnectionDelay:500,reconnectionDelayMax:3e3,transports:["websocket","polling"],tryAllTransports:!0})}connect(){if(this.listenersBound){this.socket.connect();return}this.listenersBound=!0,typeof document<"u"&&(document.documentElement.lang=this.state.preferredLanguage),this.socket.on("server:hello",({serverTime:n})=>{this.serverClock.initialize(n)}),this.socket.on("connect",()=>{var n;(n=this.stopClockSync)==null||n.call(this),this.stopClockSync=dn(this.serverClock,o=>{this.socket.timeout(3e3).emit("server:time",{},(a,r)=>{a||o(r)})}),this.updateState({connected:!1,error:null}),this.requestHostRoom()}),this.socket.on("disconnect",n=>{var o;(o=this.stopClockSync)==null||o.call(this),this.roomRequested=!1,this.updateState({connected:!1}),n==="io server disconnect"&&this.socket.connect()}),this.socket.on("connect_error",n=>{this.updateState({connected:!1,error:`${te(this.state.preferredLanguage).connectionFailed}: ${n.message}`})}),this.socket.on("room:state",({room:n})=>{Be(n.language),this.themeChanged=dt(n.theme)||this.themeChanged,this.updateState({room:n,preferredLanguage:n.language,game:n.currentRound?this.state.game:null,preferredLobbyScreen:ko(n,this.state.preferredLobbyScreen),sceneOverride:n&&!Te(n)?this.state.sceneOverride:null}),!this.autoGameApplied&&!n.selectedGameId&&this.tryAutoSelectGame(n)}),this.socket.on("game:state",({game:n})=>{this.updateState({game:n}),this.maybeSubmitPartyBoxLeaderboard(n)}),this.socket.on("game:patch",n=>{const o=So(this.state.game,n);o&&this.updateState({game:o})}),this.socket.on("scoreboard:state",n=>{this.updateState({scoreboard:n})}),this.socket.on("room:error",({message:n})=>{this.updateState({error:n})}),this.socket.on("room:closed",({message:n})=>{this.requestedRoomCode=null,this.autoGameApplied=!1,this.updateState({room:null,game:null,scoreboard:null,error:n}),this.socket.connected&&setTimeout(()=>this.requestHostRoom(),600)});const t=()=>{document.visibilityState==="visible"&&!this.socket.connected&&this.socket.connect()};window.addEventListener("online",t),document.addEventListener("visibilitychange",t),this.socket.connect()}subscribe(t){return this.listeners.add(t),t(this.state),()=>this.listeners.delete(t)}getState(){return this.state}consumeThemeChange(){const t=this.themeChanged;return this.themeChanged=!1,t}setTheme(t){var o;const n=(o=this.state.room)==null?void 0:o.code;n&&this.socket.emit("room:set-theme",{roomCode:n,theme:t},a=>{if(!a.ok){this.updateState({error:a.error});return}dt(a.data.room.theme),this.themeChanged=!0,this.updateState({room:a.data.room,error:null})})}selectGame(t){var o;const n=(o=this.state.room)==null?void 0:o.code;n&&(this.updateState({sceneOverride:null,preferredLobbyScreen:"catalog",error:null}),this.socket.emit("game:select",{roomCode:n,gameId:t}))}sendGameHostAction(t,n){var a;const o=(a=this.state.room)==null?void 0:a.code;o&&this.socket.emit("game:host-action",{roomCode:o,gameId:t,action:n})}addBots(t={}){var o;const n=(o=this.state.room)==null?void 0:o.code;n&&this.socket.emit("room:add-bots",{roomCode:n,...t},a=>{a!=null&&a.ok&&this.updateState({room:a.data.room,error:null})})}clearBots(){var n;const t=(n=this.state.room)==null?void 0:n.code;t&&this.socket.emit("room:clear-bots",{roomCode:t},o=>{o!=null&&o.ok&&this.updateState({room:o.data.room,error:null})})}shuffleTeams(){var n;const t=(n=this.state.room)==null?void 0:n.code;t&&this.socket.emit("room:shuffle-teams",{roomCode:t},o=>{o!=null&&o.ok&&this.updateState({room:o.data.room,error:null})})}maybeSubmitPartyBoxLeaderboard(t){if(t.phase!=="finished"&&t.phase!=="result"&&t.phase!=="scoreboard")return;const n=this.state.room;if(!n)return;const o=`${n.code}:${t.gameId}:${t.roundNumber}`;if(this.submittedRoundKeys.has(o))return;this.submittedRoundKeys.add(o);const a=n.players.filter(l=>!l.id.startsWith("bot_"));if(a.length===0)return;const r=Math.max(...n.players.map(l=>l.score??0),0);for(const l of a){const d=Math.max(0,Math.round(l.score??0)),m=d>0&&d>=r;fetch(`/api/game-leaderboard/${encodeURIComponent(`opl_${t.gameId}`)}/submit`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:l.name,score:d,won:m})}).catch(()=>{})}}setLanguage(t){var o;Be(t),this.updateState({preferredLanguage:t});const n=(o=this.state.room)==null?void 0:o.code;n&&this.socket.emit("room:set-language",{roomCode:n,language:t},a=>{if(!a.ok){this.updateState({error:a.error});return}Be(a.data.room.language),this.updateState({room:a.data.room,preferredLanguage:a.data.room.language,error:null})})}resolveHostControl(t,n){var a;const o=(a=this.state.room)==null?void 0:a.code;o&&this.socket.emit("host-control:resolve",{roomCode:o,playerId:t,grant:n},r=>{if(!r.ok){this.updateState({error:r.error});return}this.updateState({room:r.data.room,error:null})})}reclaimHostControl(){var n;const t=(n=this.state.room)==null?void 0:n.code;t&&this.socket.emit("host-control:release",{roomCode:t},o=>{if(!o.ok){this.updateState({error:o.error});return}this.updateState({room:o.data.room,error:null})})}getServerTime(){return this.serverClock.now()}async extendRoomLifetime(){var o,a;const t=(o=this.state.room)==null?void 0:o.code,n=te(((a=this.state.room)==null?void 0:a.language)??this.state.preferredLanguage);return!t||!this.socket.connected?n.tryAgainOffline:new Promise(r=>{this.socket.timeout(8e3).emit("room:extend-lifetime",{roomCode:t},(l,d)=>{if(l){r(n.tryAgainTimeout);return}if(!d.ok){r(d.error);return}this.updateState({room:d.data.room,error:null}),r(null)})})}kickPlayer(t){var o;const n=(o=this.state.room)==null?void 0:o.code;n&&this.socket.emit("player:kick",{roomCode:n,playerId:t},a=>{if(!a.ok){this.updateState({error:a.error});return}this.updateState({room:a.data.room,error:null})})}startRound(){const t=this.state.room,n=t==null?void 0:t.code;if(!n)return;const o=this.getSelectedGame();if((o==null?void 0:o.roundCompletionMode)==="wait_for_ready"){this.updateState({sceneOverride:null});return}this.updateState({sceneOverride:null}),this.socket.emit("round:start",{roomCode:n})}async savePerfLog(t){try{const n=await fetch(new URL("/debug/perf-log",this.serverUrl),{method:"POST",headers:{"content-type":"application/json; charset=utf-8"},body:JSON.stringify(t)}),o=await n.json();return n.ok?{ok:!0,file:o.file}:{ok:!1,error:o.error??`HTTP ${n.status}`}}catch(n){return{ok:!1,error:n instanceof Error?n.message:"Unbekannter Fehler"}}}returnToGameSelection(){const t=this.state.room;if(!t)return;const n=(o=t)=>{this.socket.emit("game:select",{roomCode:o.code,gameId:null}),this.updateState({room:{...o,selectedGameId:null,currentRound:null},game:null,sceneOverride:"catalog",preferredLobbyScreen:"catalog",error:null})};if(t.currentRound&&t.currentRound.phase!=="finished"){this.socket.emit("round:abort",{roomCode:t.code},o=>{if(!o.ok){this.updateState({error:o.error});return}n(o.data.room)});return}n()}updateState(t){this.state={...this.state,...t},t.preferredLanguage&&typeof document<"u"&&(document.documentElement.lang=t.preferredLanguage),this.scheduleNotifyListeners()}scheduleNotifyListeners(){if(this.notifyScheduled)return;this.notifyScheduled=!0;const t=()=>{this.notifyScheduled=!1;for(const n of this.listeners)n(this.state)};if(typeof window<"u"&&typeof window.requestAnimationFrame=="function"){window.requestAnimationFrame(t);return}setTimeout(t,0)}requestHostRoom(){var o;if(this.roomRequested)return;this.roomRequested=!0;const t=this.socket.id,n=((o=this.state.room)==null?void 0:o.code)??this.requestedRoomCode??void 0;this.socket.timeout(8e3).emit("room:create",{hostName:"PartyBox",language:this.state.preferredLanguage,roomCode:n},(a,r)=>{if(this.socket.id===t){if(this.roomRequested=!1,a){this.socket.connected&&setTimeout(()=>this.requestHostRoom(),2e3);return}if(!r.ok){if(this.requestedRoomCode&&!this.state.room){this.requestedRoomCode=null,setTimeout(()=>this.requestHostRoom(),100);return}this.updateState({error:r.error});return}if(Be(r.data.room.language),typeof window<"u"){const l=new URLSearchParams(window.location.search);l.set("room",r.data.room.code);const d=window.location.pathname.startsWith("/opl")?"/opl/host":"/host";window.history.replaceState(null,"",`${d}?${l.toString()}`)}this.updateState({connected:!0,room:r.data.room,preferredLanguage:r.data.room.language,error:null}),this.tryAutoSelectGame(r.data.room)}})}tryAutoSelectGame(t){this.autoGameApplied||t.selectedGameId||!this.requestedGameId||t.availableGames.some(n=>n.id===this.requestedGameId)&&(this.autoGameApplied=!0,this.selectGame(this.requestedGameId))}getSelectedGame(){const t=this.state.room;if(t!=null&&t.selectedGameId)return t.availableGames.find(n=>n.id===t.selectedGameId)}}function So(e,t){var a;if(!e||t.replace||t.gameId!==e.gameId||t.roundNumber!==e.roundNumber||t.phase!==e.phase)return null;const n=(a=Mt[t.gameId])==null?void 0:a.applyHostPatch;if(!n)return null;const o=n(e.state,t.patch);return o==null?null:{...e,updatedAt:t.updatedAt,message:t.message,state:o}}function Co(e){return!e.room}function zo(e){const t=document.createElement("aside");Re(t),ue(t,{position:"fixed",top:k.offset.edge,left:k.offset.edge,zIndex:k.zIndex.join,maxWidth:"min(320px, calc(100vw - 24px))",pointerEvents:"auto",display:"grid",gap:"10px"});let n=!1;const o=document.createElement("button");o.type="button",o.title="Handy-Controller anzeigen",o.setAttribute("aria-label","Handy-Controller anzeigen"),o.innerHTML=`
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
  `,ue(o,{display:"none",justifySelf:"start",width:"44px",height:"44px",padding:"0",border:k.border.subtle,borderRadius:k.radius.pill,background:"var(--surface)",boxShadow:k.shadow.dock,color:"var(--accent-strong)",fontFamily:"var(--font-display)",fontSize:"16px",cursor:"pointer",placeItems:"center",touchAction:"manipulation"}),t.appendChild(o);const a=Ge("paper");t.appendChild(a);const r=document.createElement("div");r.style.display="flex",r.style.alignItems="center",r.style.justifyContent="space-between",r.style.gap="12px",a.appendChild(r);const l=document.createElement("strong");l.textContent="Handy-Controller",l.style.fontSize="20px",r.appendChild(l);const d=Ce("Verstecken");d.style.background="var(--surface-muted)",r.appendChild(d);const m=document.createElement("p");m.style.margin="0",m.style.fontSize="14px",m.style.lineHeight="1.4",a.appendChild(m);const u=Je("paper");u.style.fontSize="34px",u.style.fontWeight="900",u.style.letterSpacing="0.18em",u.style.textAlign="center",u.style.padding="8px 10px",a.appendChild(u);const y=document.createElement("canvas");y.style.width="100%",y.style.height="auto",y.style.borderRadius=k.radius.section,y.style.background=$e.light.color.surfaceRaised,y.style.border=k.border.subtle,y.style.padding="10px",a.appendChild(y);const i=document.createElement("a");i.target="_blank",i.rel="noreferrer",i.style.fontSize="12px",i.style.lineHeight="1.4",i.style.color="var(--accent-strong)",i.style.wordBreak="break-all",a.appendChild(i);const c=document.createElement("small");c.textContent="Am Handy immer den angezeigten Controller-Link oder QR-Code verwenden.",c.style.color="var(--muted)",c.style.lineHeight="1.4",a.appendChild(c);function v(b){t.style.display=b?"grid":"none",t.style.pointerEvents=b?"auto":"none",t.style.left=n?"":k.offset.edge,t.style.right=n?k.offset.edge:"",t.style.justifyItems=n?"end":"stretch",o.style.display=b&&n?"grid":"none",a.style.display=b&&!n?"grid":"none"}o.addEventListener("click",()=>{n=!1,v(!0)}),d.addEventListener("click",()=>{n=!0,v(!0)}),document.body.appendChild(t);const f=e.subscribe(b=>{const g=b.room,z=Co(b),w=te((g==null?void 0:g.language)??b.preferredLanguage);if(o.title=w.showPhoneController,o.setAttribute("aria-label",w.showPhoneController),l.textContent=w.phoneController,d.textContent=w.hide,c.textContent=w.hostPageHint,v(z),!g){m.textContent=b.connected?w.hostCreatingRoom:w.hostConnecting,u.textContent="----",y.style.display="none",i.style.display="none",c.style.display="none",i.textContent="",i.removeAttribute("href");const L=y.getContext("2d");L==null||L.clearRect(0,0,y.width,y.height);return}u.style.display=co(b).roomCode?"block":"none",z&&(m.textContent=w.scanQr,u.textContent=g.code,y.style.display="block",i.style.display="block",c.style.display="block",i.textContent=g.joinUrl,i.href=g.joinUrl,at.toCanvas(y,g.joinUrl,{margin:1,width:176,color:{dark:$e.light.color.text,light:$e.light.color.surfaceRaised}}))});return()=>{f(),t.remove()}}function Lo(e){const t=document.createElement("div");ue(t,{position:"fixed",top:k.offset.edge,left:"50%",transform:"translateX(-50%)",zIndex:k.zIndex.controls,display:"none",width:"min(460px, calc(100vw - 32px))",pointerEvents:"auto"});const n=Ge("paper");n.style.gap="10px",t.appendChild(n);const o=document.createElement("strong");o.style.fontFamily="var(--font-display)",o.style.fontSize="20px",n.appendChild(o);const a=document.createElement("p");a.style.margin="0",a.style.fontSize="15px",a.style.lineHeight="1.4",n.appendChild(a);const r=document.createElement("small");r.style.color="var(--muted)",r.style.lineHeight="1.4",n.appendChild(r);const l=document.createElement("div");l.style.display="flex",l.style.gap="8px",l.style.flexWrap="wrap",n.appendChild(l);const d=Ce("","accent"),m=Ce("","neutral");l.append(d,m);let u=null;d.addEventListener("click",()=>{u&&e.resolveHostControl(u,!0)}),m.addEventListener("click",()=>{u&&e.resolveHostControl(u,!1)}),document.body.appendChild(t);const y=e.subscribe(i=>{var b,g,z;const c=te(((b=i.room)==null?void 0:b.language)??i.preferredLanguage),v=((g=i.room)==null?void 0:g.hostControl.pendingRequest)??null,f=((z=i.room)==null?void 0:z.pausedBy)??null;if(u=(v==null?void 0:v.playerId)??null,v){t.style.display="block",l.style.display="flex",o.textContent=c.hostControlRequestTitle,a.textContent=c.hostControlRequestBody(v.playerName),r.textContent=c.hostControlRequestHint,d.textContent=c.hostControlAllow,m.textContent=c.hostControlDeny;return}if(f){t.style.display="block",l.style.display="none",o.textContent=c.roundPausedTitle,a.textContent=f.playerName?c.roundPausedByPlayer(f.playerName):c.roundPausedByScreen,r.textContent=c.roundPausedHint;return}t.style.display="none"});return()=>{y(),t.remove()}}function Eo(e){const t=document.createElement("aside");t.className="opl-room-expiry",t.setAttribute("aria-live","polite"),Re(t),ue(t,{position:"fixed",top:"18px",left:"50%",transform:"translateX(-50%)",zIndex:k.zIndex.controls,width:"min(480px, calc(100vw - 36px))"});const n=Ge("paper"),o=document.createElement("strong"),a=document.createElement("div"),r=document.createElement("div");r.setAttribute("role","status"),r.style.color="var(--danger)";const l=Ce("","accent");n.append(o,a,r,l),t.append(n),document.body.append(t);let d=!1,m=null,u=0,y,i=!1;const c=()=>{var S,R,P,F;const b=e.getState();y!==((S=b.room)==null?void 0:S.code)&&(y=(R=b.room)==null?void 0:R.code,m=null,u=0);const g=te(((P=b.room)==null?void 0:P.language)??b.preferredLanguage),z=(((F=b.room)==null?void 0:F.expiresAt)??0)-e.getServerTime(),w=Date.now()<u;t.hidden=!b.room||b.room.expiresAt===null||!w&&!d&&(z<=0||z>zn),o.textContent=w?g.roomExpiryExtended:g.roomExpiryTitle;const L=Math.max(0,Math.ceil(z/1e3));a.textContent=g.roomExpiryCountdown(`${Math.floor(L/60)}:${String(L%60).padStart(2,"0")}`),a.hidden=w,l.hidden=w,l.disabled=d||!b.connected,l.textContent=d?g.roomExpiryExtending:g.roomExpiryExtend,r.textContent=m??(b.connected?"":g.connectionMissing),r.hidden=!r.textContent};l.addEventListener("click",async()=>{var z;if(d)return;d=!0,m=null,c();const b=y,g=await e.extendRoomLifetime();i||(d=!1,b===((z=e.getState().room)==null?void 0:z.code)&&(m=g,g||(u=Date.now()+5e3)),c())});const v=e.subscribe(c),f=window.setInterval(c,1e3);return()=>{i=!0,v(),window.clearInterval(f),t.remove()}}const Ut="open-party-lab.host-fps",Me="open-party-lab.host-controls-open",To=[30,60];function Ne(){return typeof window<"u"&&typeof window.localStorage<"u"}function Po(e,t){if(!Ne())return t;const n=Number(window.localStorage.getItem(e));return Number.isFinite(n)?n:t}function Ro(e,t){Ne()&&window.localStorage.setItem(e,String(t))}function Ao(e,t){if(!Ne())return t;const n=window.localStorage.getItem(e);return n===null?t:n==="1"}function Ve(e,t){Ne()&&window.localStorage.setItem(e,t?"1":"0")}function Mo(e){return e>=60?60:30}function Jt(){return Mo(Po(Ut,30))}function Qt(e){return e===60?{fpsLimit:0,targetFps:60,hasFpsLimit:!1,limitRateMs:0,targetDeltaMs:1e3/60,smoothStep:!0}:{fpsLimit:30,targetFps:30,hasFpsLimit:!0,limitRateMs:1e3/30,targetDeltaMs:1e3/30,smoothStep:!1}}function jo(e){const t=Qt(e);return{target:t.targetFps,limit:t.fpsLimit,min:20,smoothStep:t.smoothStep,forceSetTimeOut:!1}}function ot(e,t){var a,r,l;const n=Qt(t),o=e.loop;o.fpsLimit=n.fpsLimit,o.targetFps=n.targetFps,o.hasFpsLimit=n.hasFpsLimit,o._limitRate=n.limitRateMs,o._target=n.targetDeltaMs,o.smoothStep=n.smoothStep,(a=o.resetDelta)==null||a.call(o),o.running&&((r=o.sleep)==null||r.call(o),(l=o.wake)==null||l.call(o,!0))}function $o(e,t){let n=!1,o=Ao(Me,!1),a=Jt(),r=t.getState();const l=document.createElement("aside");Re(l),ue(l,{position:"fixed",right:k.offset.edge,bottom:k.offset.dockBottom,zIndex:k.zIndex.controls,pointerEvents:"none",display:"flex",flexDirection:"column",alignItems:"flex-end",gap:"12px"});const m=zt("Host-Steuerung",`
    <svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">
      <path d="M9.7 4.2 12 2.9l2.3 1.3.7 2.1 2.2.5 1.3 2.3-1.5 1.7.1 2.4 1.4 1.8-1.3 2.3-2.2.5-.7 2.1L12 21.1l-2.3-1.3-.7-2.1-2.2-.5-1.3-2.3 1.4-1.8.1-2.4-1.5-1.7 1.3-2.3 2.2-.5.7-2.1Z" />
      <circle cx="12" cy="12" r="3.35" />
      <path d="M12 8.65v1.2M15.35 12h-1.2M12 15.35v-1.2M8.65 12h1.2" opacity="0.78" />
    </svg>
  `);m.style.pointerEvents="auto",l.appendChild(m);const u=Ge("dark");ue(u,{pointerEvents:"auto",display:o?"grid":"none",width:"min(396px, calc(100vw - 24px))",maxHeight:"calc(100vh - 32px)",overflowY:"auto"}),l.insertBefore(u,m);const y=document.createElement("div");y.style.display="flex",y.style.alignItems="start",y.style.justifyContent="space-between",y.style.gap="12px",u.appendChild(y);const i=document.createElement("div");i.style.display="grid",i.style.gap="4px",y.appendChild(i);const c=document.createElement("strong");c.textContent="Host-Steuerung",c.style.fontFamily=E.titleFont,c.style.fontSize="20px",c.style.letterSpacing="0.02em",i.appendChild(c);const v=document.createElement("div");v.style.fontSize="12px",v.style.color="var(--muted)",v.textContent="FPS, Spieler und Schnellzugriff",i.appendChild(v);const f=Ce("Schliessen");y.appendChild(f);const b=document.createElement("div");b.style.display="grid",b.style.gridTemplateColumns="1fr auto",b.style.gap="10px",u.appendChild(b);const g=Je("dark");g.style.padding="10px 12px",g.style.fontFamily=E.monoFont,g.style.fontSize="26px",g.style.fontWeight="800",g.style.letterSpacing="0.14em",g.style.textAlign="center",g.style.display="flex",g.style.alignItems="center",g.style.justifyContent="space-between",g.style.gap="12px",g.style.gridColumn="1 / -1",b.appendChild(g);const z=document.createElement("span");z.style.minWidth="0",z.style.overflowWrap="anywhere",g.appendChild(z);const w=document.createElement("img");w.width=132,w.height=132,ue(w,{display:"none",flexShrink:"0",background:"#ffffff"}),g.appendChild(w);let L=null;const S=Je("dark");S.style.display="grid",S.style.alignContent="center",S.style.justifyItems="end",S.style.padding="10px 12px",S.style.fontSize="12px",S.style.color="var(--muted)",S.style.textAlign="right",S.style.whiteSpace="pre-line",S.style.gridColumn="1 / -1",b.appendChild(S);const R=Ce("","neutral");u.appendChild(R),R.addEventListener("click",()=>{t.returnToGameSelection(),o=!1,Ve(Me,!1),we()});const P=document.createElement("section");P.style.display="grid",P.style.gap="8px",u.appendChild(P);const F=document.createElement("div");F.textContent="FPS",F.style.fontSize="12px",F.style.letterSpacing="0.12em",F.style.textTransform="uppercase",F.style.color="var(--muted)",P.appendChild(F);const U=document.createElement("div");U.style.display="grid",U.style.gridTemplateColumns="repeat(2, minmax(0, 1fr))",U.style.gap="8px",P.appendChild(U);const B=new Map;for(const h of To){const s=document.createElement("button");s.type="button",s.textContent=`${h}`,s.style.padding="14px 12px",s.style.borderRadius="16px",s.style.border=k.border.subtle,s.style.background=E.panelMuted,s.style.color=E.text,s.style.fontFamily=E.titleFont,s.style.fontSize="18px",s.style.fontWeight="800",s.style.letterSpacing="0.06em",s.style.cursor="pointer",s.style.minHeight="52px",U.appendChild(s),B.set(h,s),s.addEventListener("click",()=>{a!==h&&(a=h,Ro(Ut,h),ot(e,h),we())})}const ne=document.createElement("section");ne.style.display="grid",ne.style.gap="8px",u.appendChild(ne);const D=document.createElement("div");D.style.display="flex",D.style.alignItems="baseline",D.style.justifyContent="space-between",D.style.gap="12px",ne.appendChild(D);const Q=document.createElement("div");Q.style.fontSize="12px",Q.style.letterSpacing="0.12em",Q.style.textTransform="uppercase",Q.style.color="var(--muted)",D.appendChild(Q);const J=document.createElement("output");J.style.fontFamily=E.monoFont,J.style.fontSize="16px",J.style.color=E.text,D.appendChild(J);const C=document.createElement("input");C.type="range",C.min="0",C.max="100",C.step="5",C.value=String(Math.round(_t()*100)),C.style.width="100%",C.style.minHeight="40px",C.style.accentColor=E.accent,C.style.cursor="pointer",ne.appendChild(C);function M(){const h=Number(C.value);J.textContent=h===0?"—":`${h}%`}C.addEventListener("input",()=>{fo(Number(C.value)/100),M()}),M();const I=document.createElement("section");I.style.display="grid",I.style.gap="8px",u.appendChild(I);const Y=document.createElement("div");Y.style.display="flex",Y.style.alignItems="baseline",Y.style.justifyContent="space-between",Y.style.gap="12px",I.appendChild(Y);const oe=document.createElement("div");oe.style.fontSize="12px",oe.style.letterSpacing="0.12em",oe.style.textTransform="uppercase",oe.style.color="var(--muted)",Y.appendChild(oe);const ae=document.createElement("output");ae.style.fontFamily=E.monoFont,ae.style.fontSize="16px",ae.style.color=E.text,Y.appendChild(ae);const N=document.createElement("input");N.type="range",N.min="0",N.max="100",N.step="5",N.value=String(Math.round(Nt()*100)),N.style.width="100%",N.style.minHeight="40px",N.style.accentColor=E.accent,N.style.cursor="pointer",I.appendChild(N);const he=()=>{const h=Number(N.value);ae.textContent=h===0?"—":`${h}%`};N.addEventListener("input",()=>{io(Number(N.value)/100),he()}),he();const ge=document.createElement("section");ge.style.display="grid",ge.style.gap="8px",u.appendChild(ge);const pe=document.createElement("div");pe.style.fontSize="12px",pe.style.letterSpacing="0.12em",pe.style.textTransform="uppercase",pe.style.color="var(--muted)",ge.appendChild(pe);const p=document.createElement("div");p.style.display="grid",p.style.gridTemplateColumns="repeat(2, minmax(0, 1fr))",p.style.gap="8px",ge.appendChild(p);const x=new Map;for(const h of gn){const s=document.createElement("button");s.type="button",s.style.padding="13px 12px",s.style.borderRadius="14px",s.style.border=k.border.subtle,s.style.background=E.panelMuted,s.style.color=E.text,s.style.fontFamily=E.titleFont,s.style.fontSize="16px",s.style.fontWeight="800",s.style.cursor="pointer",s.style.minHeight="48px",p.appendChild(s),x.set(h,s),s.addEventListener("click",()=>t.setTheme(h))}const A=document.createElement("section");A.style.display="grid",A.style.gap="8px",u.appendChild(A);const $=document.createElement("div");$.style.fontSize="12px",$.style.letterSpacing="0.12em",$.style.textTransform="uppercase",$.style.color="var(--muted)",A.appendChild($);const V=document.createElement("div");V.style.display="grid",V.style.gridTemplateColumns="repeat(2, minmax(0, 1fr))",V.style.gap="8px",A.appendChild(V);const W=new Map;for(const h of cn){const s=document.createElement("button");s.type="button",s.textContent=un[h],s.style.padding="13px 12px",s.style.borderRadius="14px",s.style.border=k.border.subtle,s.style.background=E.panelMuted,s.style.color=E.text,s.style.fontFamily=E.titleFont,s.style.fontSize="16px",s.style.fontWeight="800",s.style.cursor="pointer",s.style.minHeight="48px",V.appendChild(s),W.set(h,s),s.addEventListener("click",()=>{t.setLanguage(h)})}const K=document.createElement("section");K.style.display="none",K.style.gap="8px",u.appendChild(K);const G=document.createElement("div");G.style.fontSize="12px",G.style.letterSpacing="0.12em",G.style.textTransform="uppercase",G.style.color="var(--muted)",K.appendChild(G);const X=document.createElement("div");X.style.fontSize="14px",X.style.lineHeight="1.4",K.appendChild(X);const ie=Ce("","danger");ie.addEventListener("click",()=>t.reclaimHostControl()),K.appendChild(ie);const re=document.createElement("section");re.style.display="grid",re.style.gap="8px",u.appendChild(re);const H=document.createElement("div");H.style.display="flex",H.style.alignItems="center",H.style.justifyContent="space-between",H.style.gap="12px",re.appendChild(H);const ee=document.createElement("div");ee.textContent="Spieler",ee.style.fontSize="12px",ee.style.letterSpacing="0.12em",ee.style.textTransform="uppercase",ee.style.color="var(--muted)",H.appendChild(ee);const _=document.createElement("div");_.style.fontSize="12px",_.style.color="var(--muted)",H.appendChild(_);const le=document.createElement("div");le.style.display="grid",le.style.gap="8px",re.appendChild(le);const be=document.createElement("div");be.style.fontSize="12px",be.style.color="var(--muted)",be.style.lineHeight="1.4",re.appendChild(be);function Ae(h){u.style.display=o?"grid":"none",Lt(m,{active:o,label:h});const s=document.documentElement.getAttribute(qe)==="on";m.style.display=s?"none":"grid"}function ve(){var h;return((h=r.room)==null?void 0:h.language)??r.preferredLanguage}function se(h){var de;const s=((de=r.room)==null?void 0:de.hostControl.holderName)??null;K.style.display=s?"grid":"none",s&&(G.textContent=h.hostControlDelegatedTitle,X.textContent=h.hostControlDelegatedBody(s),ie.textContent=h.hostControlReclaim)}function Le(){var xe;const h=te(ve()),s=r.room,de=(s==null?void 0:s.selectedGameId)??null,fe=de?((xe=s==null?void 0:s.availableGames.find(ye=>ye.id===de))==null?void 0:xe.displayName)??h.noGame:h.noGame,O=((s==null?void 0:s.players)??[]).filter(ye=>ye.connected).length,j=(s==null?void 0:s.players.length)??0,ce=Pt(s)??"lobby";z.textContent=`${h.roomCode}
${(s==null?void 0:s.code)??"----"}`,w.alt=h.scanQr;const me=(s==null?void 0:s.joinUrl)??null;me!==L&&(L=me,w.style.display="none",w.removeAttribute("src"),me&&at.toDataURL(me,{width:264,margin:4,errorCorrectionLevel:"M",color:{dark:"#000000",light:"#ffffff"}}).then(ye=>{n||L!==me||(w.src=ye,w.style.display="block")}).catch(()=>{!n&&L===me&&(L=null)})),g.style.whiteSpace="pre-line",g.style.fontSize="20px",R.textContent=`${h.backToMenu} (G)`,R.disabled=!s,g.style.opacity=s?"1":"0.65",S.textContent=s?`${fe}
${O}/${j} ${h.players.toLowerCase()} | ${h.lifecycle(ce)}`:r.connected?`${h.connected}
${h.waitingForRoom}`:`${h.offline}
${h.connectionMissing}`}function Zt(){const h=te(ve()),s=r.room,de=(s==null?void 0:s.players)??[],fe=de.filter(j=>j.connected).length,O=Rt(s);if(_.textContent=`${fe}/${de.length}`,le.replaceChildren(),be.textContent=O?h.moderationAllowed:h.moderationLocked,de.length===0){const j=document.createElement("div");j.textContent=s?h.noPlayersConnected:h.roomListPending,j.style.padding="12px",j.style.borderRadius=k.radius.control,j.style.background=E.panelMuted,j.style.border=k.border.subtle,j.style.color=E.muted,j.style.fontSize="13px",j.style.lineHeight="1.4",le.appendChild(j);return}for(const j of de){const ce=document.createElement("div");ce.style.display="grid",ce.style.gridTemplateColumns="minmax(0, 1fr) auto",ce.style.gap="10px",ce.style.alignItems="center",ce.style.padding="10px 12px",ce.style.borderRadius=k.radius.control,ce.style.background=E.panelMuted,ce.style.border=k.border.subtle;const me=document.createElement("div");me.style.display="grid",me.style.gap="4px",ce.appendChild(me);const xe=document.createElement("div");xe.textContent=j.name,xe.style.fontSize="16px",xe.style.fontWeight="700",xe.style.lineHeight="1.2",me.appendChild(xe);const ye=document.createElement("div");ye.textContent=`${j.connected?"online":j.presence} | ${j.isReady?h.ready:h.notReady}`,ye.style.fontSize="12px",ye.style.color=E.muted,me.appendChild(ye);const Z=document.createElement("button");Z.type="button",Z.textContent=h.kick,Z.title=h.kickPlayer(j.name),Z.style.padding="10px 12px",Z.style.borderRadius="12px",Z.style.border=k.border.subtle,Z.style.background=Ct.color.dangerSoft,Z.style.color=E.danger,Z.style.fontFamily=E.bodyFont,Z.style.fontSize="13px",Z.style.fontWeight="700",Z.style.cursor=O?"pointer":"not-allowed",Z.style.minWidth="96px",Z.style.minHeight="40px",Z.disabled=!O,Z.style.opacity=O?"1":"0.52",ce.appendChild(Z),Z.addEventListener("click",()=>{O&&t.kickPlayer(j.id)}),le.appendChild(ce)}}function we(){var de;const h=te(ve());Ae(h.hostControlsTitle),c.textContent=h.hostControlsTitle,v.textContent=h.hostControlsSubtitle,f.textContent=h.close,F.textContent=h.fpsLabel,$.textContent=h.languageLabel,pe.textContent=h.themeLabel,Q.textContent=h.musicVolumeLabel,C.setAttribute("aria-label",h.musicVolumeLabel),oe.textContent=h.soundEffectsVolumeLabel,N.setAttribute("aria-label",h.soundEffectsVolumeLabel);for(const[fe,O]of x){const j=(((de=r.room)==null?void 0:de.theme)??"light")===fe;O.textContent=fe==="dark"?h.themeDark:h.themeLight,O.style.background=j?E.accent:E.panelMuted,O.style.borderColor=j?E.accentStrong:E.line,O.style.color=j?E.onAccent:E.text}ee.textContent=h.players,se(h),Le(),Zt();for(const[fe,O]of B){const j=fe===a;O.style.background=j?E.accent:E.panelMuted,O.style.borderColor=j?E.accentStrong:E.line,O.style.boxShadow=j?k.focusRing:"none",O.style.color=j?E.onAccent:E.text}const s=ve();for(const[fe,O]of W){const j=fe===s;O.style.background=j?E.accent:E.panelMuted,O.style.borderColor=j?E.accentStrong:E.line,O.style.boxShadow=j?k.focusRing:"none",O.style.color=j?E.onAccent:E.text}}m.addEventListener("click",()=>{o=!o,Ve(Me,o),we()});const st=()=>{o=!o,Ve(Me,o),we()};window.addEventListener(Qe,st),f.addEventListener("click",()=>{o=!1,Ve(Me,o),we()}),document.body.appendChild(l),ot(e,a);const Yt=t.subscribe(h=>{r=h,!n&&we()});return we(),()=>{n=!0,Yt(),window.removeEventListener(Qe,st),l.remove()}}function Go(){return window.location.origin}function Io(e=null){so();const t=Go(),n=new wo(t,e),o=Jt(),a=jo(o),r=new ke.Game({type:ke.CANVAS,parent:"app",width:1280,height:720,backgroundColor:E.background,fps:a,scale:{mode:ke.Scale.RESIZE,autoCenter:ke.Scale.CENTER_BOTH,autoRound:!0},scene:[fn,...pn]});return ot(r,o),r.registry.set("hostClient",n),r.registry.set(mn,Ct),n.subscribe(()=>{n.consumeThemeChange()&&(r.scene.getScenes(!0).forEach(l=>l.scene.restart()),r.canvas.style.background=E.background)}),vo(r,n),Xn(n),zo(n),Cn(r,n),$o(r,n),Lo(n),Eo(n),oo(n),ao(),ro(n),yo(n),n.connect(),r}var kt;const Ho=((kt=new URLSearchParams(window.location.search).get("room"))==null?void 0:kt.trim().toUpperCase())||null;Io(Ho);
