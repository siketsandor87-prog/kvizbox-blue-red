var Xt=Object.defineProperty;var en=(e,n,t)=>n in e?Xt(e,n,{enumerable:!0,configurable:!0,writable:!0,value:t}):e[n]=t;var B=(e,n,t)=>en(e,typeof n!="symbol"?n+"":n,t);import{P as Se}from"./phaser-DDdw4c5O.js";import{P as tn,c as Ct,n as zt,e as nn,i as on,r as an,a as rn,b as ln,S as sn,s as dn,d as cn,l as un,f as pn,H as mn}from"./game-external-DAWPcNtd.js";import{r as Be,e as $e,l as Ve,n as ct,a as hn,t as Ge,b as ut,h as z,c as gn,p as Lt,B as fn}from"./host-scenes-CYODvYJt.js";import{Q as st}from"./qrcode-eLwDXWG9.js";import{l as bn}from"./socket-io-BgqOfKoS.js";import"./vendor-CJPkSP-w.js";(function(){const n=document.createElement("link").relList;if(n&&n.supports&&n.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))o(a);new MutationObserver(a=>{for(const r of a)if(r.type==="childList")for(const l of r.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&o(l)}).observe(document,{childList:!0,subtree:!0});function t(a){const r={};return a.integrity&&(r.integrity=a.integrity),a.referrerPolicy&&(r.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?r.credentials="include":a.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function o(a){if(a.ep)return;a.ep=!0;const r=t(a);fetch(a.href,r)}})();const Qe="hostPerfTelemetry";function Ze(e){return e.registry.get(Qe)??new Map}class yn{constructor(n,t,o=t){B(this,"tracker");this.game=n,this.sceneKey=t,this.tracker=new tn({sourceKind:"host",ownerKey:t,sourceId:o,publishEveryMs:120,onPublish:a=>{const r=Ct(a);if(!r)return;const l=new Map(Ze(this.game));l.set(this.sceneKey,r),this.game.registry.set(Qe,l)}})}sample(n){return this.tracker.sample(n)}clear(){this.tracker.clear();const n=new Map(Ze(this.game));n.delete(this.sceneKey),this.game.registry.set(Qe,n)}}function vn(e){return Array.from(Ze(e).values())}const kn=["click","dblclick","contextmenu","mousedown","mousemove","mouseup","pointerdown","pointermove","pointerup","pointercancel","touchstart","touchmove","touchend","touchcancel","wheel"],k={zIndex:{join:String(Ve.join),debug:String(Ve.debug),dock:String(Ve.dock),controls:String(Ve.controls)},offset:{edge:"18px",dockBottom:"16px"},surface:{glass:"var(--scrim-surface)",glassStrong:"var(--surface)",glassDeep:"var(--scrim-surface-soft)"},border:{subtle:"1px solid var(--line)"},shadow:{dock:$e.dock,dockActive:$e.dockActive,panel:$e.panel,card:$e.card},radius:{panel:`${Be.lg}px`,section:`${Be.md}px`,control:`${Be.sm}px`,pill:`${Be.pill}px`},focusRing:"0 0 0 3px var(--accent-strong)"};function me(e,n){Object.assign(e.style,n)}function Ie(e){const n=t=>{t.stopPropagation()};for(const t of kn)e.addEventListener(t,n)}function Oe(e="dark"){const n=document.createElement("div");return Ie(n),me(n,{display:"grid",gap:"12px",padding:"16px",background:e==="paper"?k.surface.glassStrong:k.surface.glass,border:k.border.subtle,borderRadius:k.radius.panel,boxShadow:k.shadow.panel,color:"var(--ink)",fontFamily:"var(--font-body)",backdropFilter:e==="paper"?"none":"blur(10px)"}),n}function Ye(e="dark"){const n=document.createElement("div");return me(n,{borderRadius:k.radius.section,border:k.border.subtle,background:e==="paper"?"var(--surface-muted)":k.surface.glassDeep}),n}function Te(e,n="neutral"){const t=document.createElement("button");t.type="button",t.textContent=e;const o=n==="danger"?{border:"1px solid color-mix(in srgb, var(--danger) 40%, transparent)",background:"var(--danger-soft)",color:"var(--danger)"}:n==="accent"?{border:"1px solid var(--accent)",background:"var(--accent)",color:"var(--on-accent)"}:{border:k.border.subtle,background:"var(--surface)",color:"var(--ink)"};return me(t,{...o,padding:"8px 14px",borderRadius:k.radius.pill,fontFamily:"var(--font-body)",fontSize:"13px",fontWeight:"600",cursor:"pointer",touchAction:"manipulation",transition:"background 140ms ease, border-color 140ms ease, color 140ms ease"}),t}function Et(e,n){const t=document.createElement("button");t.type="button",me(t,{position:"relative",overflow:"hidden",isolation:"isolate",border:k.border.subtle,borderRadius:k.radius.pill,width:"52px",height:"52px",padding:"0",background:"var(--surface)",color:"var(--ink)",fontFamily:"var(--font-body)",cursor:"pointer",boxShadow:k.shadow.dock,display:"grid",placeItems:"center",touchAction:"manipulation",transition:"transform 160ms ease, border-color 160ms ease, box-shadow 160ms ease, background 160ms ease, color 160ms ease, opacity 160ms ease",outline:"none"}),t.dataset.borderColor="var(--line)",t.dataset.boxShadow=k.shadow.dock,t.dataset.iconTransform="rotate(0deg)",t.setAttribute("aria-label",e),t.setAttribute("aria-expanded","false"),t.title=e,t.innerHTML=`
    <span data-host-chrome-icon style="display: grid; place-items: center; transition: transform 180ms ease;">
      ${n}
    </span>
  `;const o=a=>{if(t.disabled)return;const r=t.getAttribute("aria-expanded")==="true";t.style.transform=a?"translateY(-2px) scale(1.03)":"translateY(0) scale(1)",t.style.borderColor=a?"color-mix(in srgb, var(--accent) 55%, transparent)":t.dataset.borderColor??"var(--line)",t.style.boxShadow=a?`${$e.panel}, ${k.focusRing}`:t.dataset.boxShadow??k.shadow.dock;const l=t.querySelector("[data-host-chrome-icon]");l&&(l.style.transform=a?r?"rotate(58deg)":"rotate(18deg)":t.dataset.iconTransform??"rotate(0deg)")};return t.addEventListener("pointerenter",()=>o(!0)),t.addEventListener("pointerleave",()=>o(!1)),t.addEventListener("focus",()=>o(!0)),t.addEventListener("blur",()=>o(!1)),t}function Tt(e,n){const t=n.active===!0,o=n.disabled===!0,a=t?"var(--accent-strong)":"var(--line)",r=t?k.shadow.dockActive:k.shadow.dock,l=t?"rotate(45deg)":"rotate(0deg)",m=e.querySelector("[data-host-chrome-icon]");e.dataset.borderColor=a,e.dataset.boxShadow=r,e.dataset.iconTransform=l,e.disabled=o,e.style.background=t?"var(--accent)":"var(--surface)",e.style.borderColor=a,e.style.boxShadow=r,e.style.color=t?"var(--on-accent)":"var(--ink)",e.style.cursor=o?"default":"pointer",e.style.opacity=o?"0.45":"1",e.style.transform="translateY(0) scale(1)",e.setAttribute("aria-expanded",t?"true":"false"),n.label&&(e.title=n.label,e.setAttribute("aria-label",n.label)),m&&(m.style.transform=l)}const Pt="open-party-lab.host-debug-overlay";function Rt(){return typeof window<"u"&&typeof window.localStorage<"u"}function xn(){return typeof window>"u"?!1:new URLSearchParams(window.location.search).get("debug")==="1"?!0:Rt()?window.localStorage.getItem(Pt)==="1":!1}function wn(e){Rt()&&window.localStorage.setItem(Pt,e?"1":"0")}function Sn(e){return e.renderer instanceof Se.Renderer.Canvas.CanvasRenderer?"Canvas":e.renderer instanceof Se.Renderer.WebGL.WebGLRenderer?"WebGL":"Unbekannt"}function pt(e,n,t){const o=vn(e),a=(t?o.find(l=>l.ownerKey===t):null)??null;return a!=null&&a.tags.mapId?a:o.filter(l=>l.tags.gameId===n).sort((l,m)=>m.updatedAtMs-l.updatedAtMs)[0]??a??null}function Cn(e,n){let t=xn(),o=!1,a=0,r=!1,l=!1,m=0,h=0,p="Bereit",y=[],d=0;const c=[],b=document.createElement("aside");Ie(b),me(b,{position:"fixed",left:k.offset.edge,bottom:k.offset.edge,zIndex:k.zIndex.debug,maxWidth:"min(340px, calc(100vw - 24px))",pointerEvents:"none",display:t?"block":"none"});const f=Oe("dark");f.style.gap="8px",f.style.padding="12px 14px",f.style.boxShadow=k.shadow.card,f.style.color="var(--ink)",f.style.fontFamily="var(--font-mono)",f.style.pointerEvents="auto",b.appendChild(f);const w=document.createElement("strong");w.textContent="Debug",w.style.fontSize="13px",w.style.letterSpacing="0.08em",f.appendChild(w);const v=document.createElement("div");v.style.display="flex",v.style.gap="8px",v.style.flexWrap="wrap",f.appendChild(v);const T=document.createElement("button");T.type="button",T.style.padding="6px 10px",T.style.borderRadius="10px",T.style.border=k.border.subtle,T.style.background="var(--danger-soft)",T.style.color="var(--danger)",T.style.font="inherit",T.style.cursor="pointer",v.appendChild(T);const S=document.createElement("button");S.type="button",S.style.padding="6px 10px",S.style.borderRadius="10px",S.style.border=k.border.subtle,S.style.background="var(--accent-soft)",S.style.color="var(--accent-strong)",S.style.font="inherit",S.style.cursor="pointer",v.appendChild(S);const E=document.createElement("div");E.style.fontSize="11px",E.style.lineHeight="1.35",E.style.color="var(--accent-strong)",f.appendChild(E);const C=document.createElement("pre");C.style.margin="0",C.style.whiteSpace="pre-wrap",C.style.fontSize="16px",C.style.fontWeight="700",C.style.lineHeight="1.45",C.style.color="var(--ink-soft)",f.appendChild(C),document.body.appendChild(b);function A(x){for(;c.length>0&&x-c[0]>1e3;)c.shift();if(c.length<2)return c.length===1&&x-c[0]<=250?d:0;const M=c[0]??x,I=c[c.length-1]??x,Y=Math.max(1,I-M);return(c.length-1)*1e3/Y}function R(){const x=performance.now();c.push(x),d=A(x)}e.events.on(Se.Core.Events.POST_STEP,R);function _(){b.style.display=t?"block":"none"}function U(){return t||r||l}function H(){if(T.textContent=r?"Stop":"Record",T.disabled=l,S.textContent=l?"Speichern...":"Log sichern",S.disabled=l||y.length===0,T.style.opacity=l?"0.55":"1",S.style.opacity=S.disabled?"0.55":"1",r){const x=Math.max(0,performance.now()-m);E.textContent=`Aufnahme laeuft | ${y.length} Samples | ${(x/1e3).toFixed(1)} s`;return}E.textContent=p}async function ne(){var F,he,ce,ue;if(l||y.length===0)return;l=!0,p="Speichere Log...",H();const x=n.getState(),M=e.scene.getScenes(!0)[0],I=pt(e,((F=x.room)==null?void 0:F.selectedGameId)??null,(M==null?void 0:M.scene.key)??null),Y=Date.now(),oe={capturedAt:new Date(Y).toISOString(),capturedAtMs:Y,sourceKind:"host",source:"host-debug-overlay",roomCode:((he=x.room)==null?void 0:he.code)??null,gameId:((ce=x.room)==null?void 0:ce.selectedGameId)??null,sceneKey:(I==null?void 0:I.ownerKey)??(M==null?void 0:M.scene.key)??null,mapId:typeof(I==null?void 0:I.tags.mapId)=="string"?I.tags.mapId:null,renderer:Sn(e),userAgent:navigator.userAgent,meta:{currentSceneKey:(M==null?void 0:M.scene.key)??null,viewportWidth:window.innerWidth,viewportHeight:window.innerHeight,devicePixelRatio:window.devicePixelRatio},sampleCount:y.length,durationMs:y.length>0?((ue=y[y.length-1])==null?void 0:ue.elapsedMs)??0:0,samples:y},ae=await n.savePerfLog(oe);l=!1,ae.ok?(p=`Gespeichert: ${ae.file??"Temp/perf-logs"}`,y=[],r=!1,m=0,h=0):p=`Fehler: ${ae.error??"Log konnte nicht gespeichert werden."}`,H(),W()}function W(){var ae,F,he;if(!U()||(d=A(performance.now()),C.textContent=`FPS ${d.toFixed(1)}`,!r))return;const x=n.getState(),M=e.scene.getScenes(!0)[0],I=x.game,Y=pt(e,((ae=x.room)==null?void 0:ae.selectedGameId)??null,(M==null?void 0:M.scene.key)??null),oe=performance.now();oe-h>=200&&(y.push({capturedAtMs:Date.now(),elapsedMs:oe-m,fps:d,frameTimeMs:e.loop.delta,phase:(I==null?void 0:I.phase)??null,perfMetrics:Ct(Y),info:{sceneKey:(M==null?void 0:M.scene.key)??null,roomCode:((F=x.room)==null?void 0:F.code)??null,gameId:((he=x.room)==null?void 0:he.selectedGameId)??null}}),h=oe,H())}function Q(){if(o)return;const x=performance.now();U()&&x-a>=200&&(W(),a=x),window.requestAnimationFrame(Q)}function J(x){if(x.repeat||x.key.toLowerCase()!=="d")return;const M=x.target,I=M==null?void 0:M.tagName;I==="INPUT"||I==="TEXTAREA"||I==="SELECT"||(M==null?void 0:M.isContentEditable)===!0||(t=!t,wn(t),_(),W())}return T.addEventListener("click",()=>{if(!l){if(r){r=!1,p=`${y.length} Samples bereit.`,H();return}y=[],r=!0,m=performance.now(),h=0,p="Aufnahme gestartet.",H(),W()}}),S.addEventListener("click",()=>{ne()}),window.addEventListener("keydown",J),_(),H(),U()&&W(),window.requestAnimationFrame(Q),()=>{o=!0,e.events.off(Se.Core.Events.POST_STEP,R),window.removeEventListener("keydown",J),b.remove()}}function At(e){var n;return((n=e==null?void 0:e.currentRound)==null?void 0:n.phase)??(e==null?void 0:e.lifecycle)??null}function Pe(e){return!!(e!=null&&e.currentRound&&e.currentRound.phase!=="finished")}function Mt(e){return!Pe(e)}const zn={es:{showRules:"Ver reglas",shuffleTeams:"Mezclar equipos",reconnectingToRoom:"Se perdió la conexión. Reconectando con la sala…",connectionFailed:"No se pudo conectar con el servidor",tryAgainOffline:"Sin conexión. Vuelve a intentarlo.",tryAgainTimeout:"Sin respuesta. Vuelve a intentarlo.",shellKicker:"Elige un juego",shellTitle:"¿A qué jugamos?",shellSetupKicker:"Ajustes",shellStartRound:"Iniciar ronda",shellRoundRunning:"Ronda en curso",shellBackToCatalog:"Volver a los juegos",shellRosterEmpty:"Aún no hay nadie. Escanea el código para unirte.",roomExpiryTitle:"La sala cerrará pronto",roomExpiryExtend:"Ampliar 1 hora",roomExpiryExtending:"Ampliando…",roomExpiryExtended:"Se amplió la sala una hora.",roundPausedTitle:"Ronda en pausa",roundPausedByScreen:"El menú del anfitrión está abierto.",roundPausedHint:"La ronda se reanuda al cerrar el menú.",hostControlRequestTitle:"¿Ceder el control?",hostControlRequestHint:"La selección de juegos, el inicio de rondas y la gestión de jugadores pasan al celular.",hostControlAllow:"Permitir",hostControlDeny:"Rechazar",hostControlDelegatedTitle:"Control desde el celular",hostControlReclaim:"Recuperar el control",languageLabel:"Idioma",themeLabel:"Tema",themeLight:"Claro",themeDark:"Oscuro",phoneController:"Control desde el celular",showPhoneController:"Mostrar el control para celular",hide:"Ocultar",fullscreen:"Pantalla completa",exitFullscreen:"Salir de pantalla completa",fpsLabel:"FPS",musicVolumeLabel:"Música",soundEffectsVolumeLabel:"Efectos de sonido",hostControlsTitle:"Controles del anfitrión",hostControlsSubtitle:"Audio, video, idioma, jugadores",close:"Cerrar",noGame:"Sin juego",connected:"Conectado",waitingForRoom:"Esperando una sala",offline:"Sin conexión",connectionMissing:"Sin conexión",players:"Jugadores",selected:"Seleccionado",lobby:"Sala de espera",connectedShort:"conectado",noPlayersJoined:"Aún no se ha unido nadie.",noPlayersConnected:"Aún no hay jugadores conectados.",roomListPending:"La lista aparecerá cuando haya una sala.",moderationAllowed:"Puedes retirar jugadores antes o entre rondas.",moderationLocked:"No se puede retirar a un jugador durante una ronda.",ready:"listo",waiting:"en espera",reconnecting:"reconectando",notReady:"no está listo",kick:"Retirar",roomCode:"CÓDIGO DE SALA",join:"Unirse",lobbyTitle:"Sala de espera",lobbyPlayersTitle:"Jugadores en la sala",quickStartTitle:"Inicio rápido",gameSelectionFallback:"Selección de juegos",gameSelectRoundActiveSubtitle:"La lista de juegos está abierta. Puedes elegir e iniciar otro juego al terminar la ronda.",gameSelectAutoReadySubtitle:"Elige un juego con el mouse o una tecla numérica. La ronda empieza cuando todos estén listos.",gameSelectClassicSubtitle:"Elige un juego con el mouse o una tecla numérica. Pulsa la barra espaciadora para iniciar la ronda.",playerStatusTitle:"Estado de los jugadores",noActiveGameTitle:"No hay un juego activo",noActiveGameSelectLine:"Elige una tarjeta de juego.",noActiveGameRoundActiveLine:"Cuando termine la ronda, podrás elegir otro juego aquí.",noActiveGameStartLine:"Según el juego, la ronda empieza cuando todos estén listos o al pulsar la barra espaciadora.",activeRoundLockedLine:"Podrás elegir otro juego cuando termine la ronda.",setupChoicePendingLine:"Todos deben hacer su selección primero.",autoReadyLine:"Todos deben indicar en su celular que están listos.",spaceStartLine:"Pulsa la barra espaciadora para empezar cuando haya suficientes jugadores.",setupControlsLine:"Puedes configurar las opciones de este juego aquí.",afterRoundSwitchLine:"Al terminar la ronda, podrás cambiar de juego.",autoStartsWhenReadyLine:"La ronda empieza automáticamente cuando todos estén listos.",readyVisibleLine:"Aquí puedes ver quién está listo y el estado de la ronda.",setupFollowsTitle:"Siguiente paso: ajustes",readyToStartTitle:"Todo listo para empezar",backToMenu:"Volver al menú",backToMenuShort:"Menú",gameLobbySubtitle:"Configuren la ronda y empiecen juntos.",gameLobbySetupTitle:"Ajustes de la ronda",characterSelecting:"Eligiendo personaje",errorLabel:"Error",roomPrefix:"Sala",hostCreatingRoom:"Creando sala…",hostConnecting:"Conectando con el servidor…",scanQr:"Escanea el código QR o abre el enlace en tu celular",hostPageHint:"Abre el enlace del control o escanea el código QR con el celular.",serverOnline:"Servidor conectado",serverOffline:"Servidor desconectado",readyNextTitle:"Listos para la siguiente ronda",shellNeedsPlayers:e=>`Faltan ${e} jugadores.`,shellReadyCount:(e,n)=>`${e} de ${n} listos`,roomExpiryBody:e=>`La sala cerrará en unos ${e} minutos.`,roomExpiryCountdown:e=>`La sala cerrará en ${e}.`,roundPausedByPlayer:e=>`${e} abrió el menú del anfitrión.`,hostControlRequestBody:e=>`${e} quiere tomar el control.`,hostControlDelegatedBody:e=>`${e} tiene el control.`,playerRange:(e,n)=>`${e}–${n} jugadores`,kickPlayer:e=>`Retirar a ${e}`,playersConnected:(e,n)=>`Jugadores conectados: ${e}/${n}`,morePlayers:e=>`+${e} jugadores`,quickStartLines:["Elige un juego con el mouse o una tecla numérica.","La ronda empieza automáticamente o con la barra espaciadora."],lifecycle:e=>({lobby:"Sala de espera",game_selected:"Juego seleccionado",round_intro:"Introducción",countdown:"Cuenta regresiva",playing:"En juego",locked:"Cerrada",result:"Resultado",scoreboard:"Clasificación",finished:"Terminada"})[e]??e},fr:{showRules:"Voir les règles",shuffleTeams:"Mélanger les équipes",reconnectingToRoom:"Connexion perdue. Reconnexion à la salle…",connectionFailed:"Impossible de se connecter au serveur",tryAgainOffline:"Pas de connexion. Réessayez.",tryAgainTimeout:"Pas de réponse. Réessayez.",shellKicker:"Choisissez un jeu",shellTitle:"À quoi joue-t-on ?",shellSetupKicker:"Paramètres",shellStartRound:"Lancer la manche",shellRoundRunning:"Manche en cours",shellBackToCatalog:"Retour aux jeux",shellRosterEmpty:"Il n’y a encore personne. Scannez le code pour rejoindre la salle.",roomExpiryTitle:"La salle va bientôt fermer",roomExpiryExtend:"Prolonger d’une heure",roomExpiryExtending:"Prolongation…",roomExpiryExtended:"La salle a été prolongée d’une heure.",roundPausedTitle:"Manche en pause",roundPausedByScreen:"Le menu de l’hôte est ouvert.",roundPausedHint:"La manche reprendra à la fermeture du menu.",hostControlRequestTitle:"Passer les commandes ?",hostControlRequestHint:"Le choix du jeu, le lancement des manches et la gestion des joueurs passent sur le téléphone.",hostControlAllow:"Autoriser",hostControlDeny:"Refuser",hostControlDelegatedTitle:"Le téléphone a les commandes",hostControlReclaim:"Reprendre les commandes",languageLabel:"Langue",themeLabel:"Thème",themeLight:"Clair",themeDark:"Sombre",phoneController:"Manette sur téléphone",showPhoneController:"Afficher la manette sur téléphone",hide:"Masquer",fullscreen:"Plein écran",exitFullscreen:"Quitter le plein écran",fpsLabel:"IPS",musicVolumeLabel:"Musique",soundEffectsVolumeLabel:"Effets sonores",hostControlsTitle:"Commandes de l’hôte",hostControlsSubtitle:"Son, image, langue, joueurs",close:"Fermer",noGame:"Aucun jeu",connected:"Connecté",waitingForRoom:"En attente d’une salle",offline:"Hors ligne",connectionMissing:"Connexion indisponible",players:"Joueurs",selected:"Sélectionné",lobby:"Salle d’attente",connectedShort:"connecté",noPlayersJoined:"Personne n’a encore rejoint la salle.",noPlayersConnected:"Aucun joueur connecté pour l’instant.",roomListPending:"La liste apparaît dès qu’une salle est ouverte.",moderationAllowed:"Les joueurs peuvent être retirés avant ou entre les manches.",moderationLocked:"Impossible de retirer un joueur pendant une manche.",ready:"prêt",waiting:"en attente",reconnecting:"reconnexion",notReady:"pas prêt",kick:"Retirer",roomCode:"CODE DE LA SALLE",join:"Rejoindre",lobbyTitle:"Salle d’attente",lobbyPlayersTitle:"Joueurs dans la salle",quickStartTitle:"Démarrage rapide",gameSelectionFallback:"Choix du jeu",gameSelectRoundActiveSubtitle:"Le catalogue est ouvert. Attendez la fin de la manche pour choisir et lancer un autre jeu.",gameSelectAutoReadySubtitle:"Choisissez un jeu à la souris ou avec une touche numérique. La manche commence quand tout le monde est prêt.",gameSelectClassicSubtitle:"Choisissez un jeu à la souris ou avec une touche numérique. Appuyez sur Espace pour lancer la manche.",playerStatusTitle:"État des joueurs",noActiveGameTitle:"Aucun jeu en cours",noActiveGameSelectLine:"Choisissez une carte de jeu.",noActiveGameRoundActiveLine:"Vous pourrez choisir un autre jeu ici à la fin de la manche.",noActiveGameStartLine:"Selon le jeu, la manche commence quand tout le monde est prêt ou à l’appui sur Espace.",activeRoundLockedLine:"Vous pourrez choisir un autre jeu à la fin de la manche.",setupChoicePendingLine:"Chaque joueur doit d’abord faire son choix.",autoReadyLine:"Chaque joueur doit se déclarer prêt sur son téléphone.",spaceStartLine:"Appuyez sur Espace pour commencer dès qu’il y a assez de joueurs.",setupControlsLine:"Vous pouvez régler les options du jeu ici.",afterRoundSwitchLine:"Vous pourrez changer de jeu à la fin de la manche.",autoStartsWhenReadyLine:"La manche démarre automatiquement quand tout le monde est prêt.",readyVisibleLine:"Vous pouvez voir ici qui est prêt et où en est la manche.",setupFollowsTitle:"Étape suivante : réglages",readyToStartTitle:"Tout est prêt pour démarrer",backToMenu:"Retour au menu",backToMenuShort:"Menu",gameLobbySubtitle:"Réglez la manche et démarrez ensemble.",gameLobbySetupTitle:"Réglages de la manche",characterSelecting:"Choisit un personnage",errorLabel:"Erreur",roomPrefix:"Salle",hostCreatingRoom:"Création de la salle…",hostConnecting:"Connexion au serveur…",scanQr:"Scannez le code QR ou ouvrez le lien sur votre téléphone",hostPageHint:"Ouvrez le lien de la manette ou scannez le code QR avec votre téléphone.",serverOnline:"Serveur en ligne",serverOffline:"Serveur hors ligne",readyNextTitle:"Prêts pour la prochaine manche",shellNeedsPlayers:e=>`Joueurs manquants : ${e}.`,shellReadyCount:(e,n)=>`${e} prêts sur ${n}`,roomExpiryBody:e=>`La salle fermera dans environ ${e} minutes.`,roomExpiryCountdown:e=>`La salle fermera dans ${e}.`,roundPausedByPlayer:e=>`${e} a ouvert le menu de l’hôte.`,hostControlRequestBody:e=>`${e} souhaite prendre les commandes.`,hostControlDelegatedBody:e=>`${e} a les commandes.`,playerRange:(e,n)=>`${e} à ${n} joueurs`,kickPlayer:e=>`Retirer ${e}`,playersConnected:(e,n)=>`Joueurs connectés : ${e}/${n}`,morePlayers:e=>`+${e} joueurs`,quickStartLines:["Choisissez un jeu à la souris ou avec une touche numérique.","La manche commence automatiquement ou avec Espace."],lifecycle:e=>({lobby:"Salle d’attente",game_selected:"Jeu choisi",round_intro:"Présentation",countdown:"Compte à rebours",playing:"En jeu",locked:"Verrouillée",result:"Résultat",scoreboard:"Classement",finished:"Terminée"})[e]??e},"pt-BR":{showRules:"Ver regras",shuffleTeams:"Embaralhar equipes",reconnectingToRoom:"Conexão perdida. Reconectando à sala…",connectionFailed:"Não foi possível conectar ao servidor",tryAgainOffline:"Sem conexão. Tente novamente.",tryAgainTimeout:"Sem resposta. Tente novamente.",shellKicker:"Escolha um jogo",shellTitle:"O que vamos jogar?",shellSetupKicker:"Configurações",shellStartRound:"Iniciar rodada",shellRoundRunning:"Rodada em andamento",shellBackToCatalog:"Voltar aos jogos",shellRosterEmpty:"Ainda não há ninguém. Escaneie o código para entrar.",roomExpiryTitle:"A sala vai fechar em breve",roomExpiryExtend:"Prorrogar por 1 hora",roomExpiryExtending:"Prorrogando…",roomExpiryExtended:"A sala foi prorrogada por uma hora.",roundPausedTitle:"Rodada pausada",roundPausedByScreen:"O menu do anfitrião está aberto.",roundPausedHint:"A rodada continua quando o menu for fechado.",hostControlRequestTitle:"Transferir o controle?",hostControlRequestHint:"A seleção de jogos, o início das rodadas e a lista de jogadores passam para o celular.",hostControlAllow:"Permitir",hostControlDeny:"Recusar",hostControlDelegatedTitle:"Controle pelo celular",hostControlReclaim:"Retomar o controle",languageLabel:"Idioma",themeLabel:"Tema",themeLight:"Claro",themeDark:"Escuro",phoneController:"Controle pelo celular",showPhoneController:"Mostrar controle pelo celular",hide:"Ocultar",fullscreen:"Tela cheia",exitFullscreen:"Sair da tela cheia",fpsLabel:"FPS",musicVolumeLabel:"Música",soundEffectsVolumeLabel:"Efeitos sonoros",hostControlsTitle:"Controles do anfitrião",hostControlsSubtitle:"Áudio, vídeo, idioma, jogadores",close:"Fechar",noGame:"Nenhum jogo",connected:"Conectado",waitingForRoom:"Aguardando uma sala",offline:"Offline",connectionMissing:"Sem conexão",players:"Jogadores",selected:"Selecionado",lobby:"Sala de espera",connectedShort:"conectado",noPlayersJoined:"Ninguém entrou ainda.",noPlayersConnected:"Ainda não há jogadores conectados.",roomListPending:"A lista aparece assim que uma sala for criada.",moderationAllowed:"Você pode remover jogadores antes ou entre rodadas.",moderationLocked:"Não é possível remover jogadores durante uma rodada.",ready:"pronto",waiting:"aguardando",reconnecting:"reconectando",notReady:"não está pronto",kick:"Remover",roomCode:"CÓDIGO DA SALA",join:"Entrar",lobbyTitle:"Sala de espera",lobbyPlayersTitle:"Jogadores na sala",quickStartTitle:"Início rápido",gameSelectionFallback:"Seleção de jogos",gameSelectRoundActiveSubtitle:"O catálogo está aberto. Aguarde o fim da rodada para escolher e iniciar outro jogo.",gameSelectAutoReadySubtitle:"Escolha um jogo com o mouse ou uma tecla numérica. A rodada começa quando todos estiverem prontos.",gameSelectClassicSubtitle:"Escolha um jogo com o mouse ou uma tecla numérica. Pressione Espaço para iniciar a rodada.",playerStatusTitle:"Status dos jogadores",noActiveGameTitle:"Nenhum jogo em andamento",noActiveGameSelectLine:"Escolha um cartão de jogo.",noActiveGameRoundActiveLine:"Você pode escolher outro jogo aqui quando a rodada terminar.",noActiveGameStartLine:"Dependendo do jogo, a rodada começa quando todos estiverem prontos ou ao pressionar Espaço.",activeRoundLockedLine:"Você poderá escolher outro jogo quando a rodada terminar.",setupChoicePendingLine:"Todos precisam fazer sua escolha primeiro.",autoReadyLine:"Todos precisam confirmar no celular que estão prontos.",spaceStartLine:"Pressione Espaço para começar assim que houver jogadores suficientes.",setupControlsLine:"Você pode ajustar as opções do jogo aqui.",afterRoundSwitchLine:"Você pode trocar de jogo quando a rodada terminar.",autoStartsWhenReadyLine:"A rodada começa automaticamente quando todos estiverem prontos.",readyVisibleLine:"Acompanhe aqui quem está pronto e o status da rodada.",setupFollowsTitle:"Próxima etapa: configurações",readyToStartTitle:"Tudo pronto para começar",backToMenu:"Voltar ao menu",backToMenuShort:"Menu",gameLobbySubtitle:"Configurem a rodada e comecem juntos.",gameLobbySetupTitle:"Configuração da rodada",characterSelecting:"Escolhendo personagem",errorLabel:"Erro",roomPrefix:"Sala",hostCreatingRoom:"Criando sala…",hostConnecting:"Conectando ao servidor…",scanQr:"Escaneie o código QR ou abra o link no celular",hostPageHint:"Abra o link do controle ou escaneie o código QR com o celular.",serverOnline:"Servidor online",serverOffline:"Servidor offline",readyNextTitle:"Prontos para a próxima rodada",shellNeedsPlayers:e=>`Faltam ${e} jogadores.`,shellReadyCount:(e,n)=>`${e} de ${n} prontos`,roomExpiryBody:e=>`A sala fecha em cerca de ${e} minutos.`,roomExpiryCountdown:e=>`A sala fecha em ${e}.`,roundPausedByPlayer:e=>`${e} abriu o menu do anfitrião.`,hostControlRequestBody:e=>`${e} quer assumir o controle.`,hostControlDelegatedBody:e=>`${e} está no controle.`,playerRange:(e,n)=>`${e}–${n} jogadores`,kickPlayer:e=>`Remover ${e}`,playersConnected:(e,n)=>`Jogadores conectados: ${e}/${n}`,morePlayers:e=>`+${e} jogadores`,quickStartLines:["Escolha um jogo com o mouse ou uma tecla numérica.","A rodada começa automaticamente ou com a tecla Espaço."],lifecycle:e=>({lobby:"Sala de espera",game_selected:"Jogo selecionado",round_intro:"Introdução",countdown:"Contagem regressiva",playing:"Em jogo",locked:"Bloqueada",result:"Resultado",scoreboard:"Classificação",finished:"Encerrada"})[e]??e}},jt="open-party-lab.host-language";function Ln(){if(typeof window>"u"||typeof window.localStorage>"u")return"en";const e=window.localStorage.getItem(jt);return e?zt(e):"en"}function qe(e){typeof window>"u"||typeof window.localStorage>"u"||window.localStorage.setItem(jt,e)}const En={de:{showRules:"Regeln anzeigen",shuffleTeams:"Teams neu mischen",reconnectingToRoom:"Verbindung unterbrochen. Dein Raum wird automatisch wieder verbunden…",connectionFailed:"Verbindung zum Server fehlgeschlagen",tryAgainOffline:"Keine Verbindung. Bitte erneut versuchen.",tryAgainTimeout:"Keine Antwort. Bitte erneut versuchen.",shellKicker:"Spiel waehlen",shellTitle:"Was spielen wir?",shellSetupKicker:"Einstellungen",shellStartRound:"Runde starten",shellRoundRunning:"Runde laeuft",shellBackToCatalog:"Zur Auswahl",shellRosterEmpty:"Noch niemand da. Code scannen zum Beitreten.",shellNeedsPlayers:e=>e===1?"Es fehlt noch 1 Spieler.":`Es fehlen noch ${e} Spieler.`,shellReadyCount:(e,n)=>`${e} von ${n} bereit`,roomExpiryTitle:"Raum laeuft bald ab",roomExpiryBody:e=>`Dieser Raum wird in etwa ${e} Minuten geschlossen.`,roomExpiryExtend:"Um 1 Stunde verlaengern",roomExpiryExtending:"Verlaengere...",roomExpiryExtended:"Raum um eine Stunde verlängert.",roomExpiryCountdown:e=>`Dieser Raum wird in ${e} geschlossen.`,roundPausedTitle:"Runde angehalten",roundPausedByPlayer:e=>`${e} hat das Host-Menue geoeffnet.`,roundPausedByScreen:"Das Host-Menue ist geoeffnet.",roundPausedHint:"Es geht weiter, sobald das Menue geschlossen wird.",hostControlRequestTitle:"Steuerung uebernehmen?",hostControlRequestBody:e=>`${e} moechte den Host steuern.`,hostControlRequestHint:"Spielauswahl, Rundenstart und Spielerverwaltung wandern aufs Handy.",hostControlAllow:"Erlauben",hostControlDeny:"Ablehnen",hostControlDelegatedTitle:"Handy steuert",hostControlDelegatedBody:e=>`${e} steuert den Host.`,hostControlReclaim:"Zurueckholen",languageLabel:"Sprache",themeLabel:"Design",themeLight:"Hell",themeDark:"Dunkel",phoneController:"Handy-Controller",showPhoneController:"Handy-Controller anzeigen",hide:"Verstecken",fullscreen:"Vollbild",exitFullscreen:"Vollbild beenden",fpsLabel:"FPS",musicVolumeLabel:"Musik",soundEffectsVolumeLabel:"Soundeffekte",hostControlsTitle:"Host-Steuerung",hostControlsSubtitle:"Audio, Bild, Sprache, Spieler",close:"Schliessen",noGame:"Kein Spiel",connected:"Verbunden",waitingForRoom:"Warte auf Raum",offline:"Offline",connectionMissing:"Verbindung fehlt",players:"Spieler",playerRange:(e,n)=>`${e}-${n} Spieler`,selected:"Ausgewaehlt",lobby:"Lobby",connectedShort:"verbunden",noPlayersJoined:"Noch keine Spieler beigetreten.",noPlayersConnected:"Noch keine Spieler verbunden.",roomListPending:"Sobald ein Raum da ist, erscheint die Liste hier.",moderationAllowed:"Spieler koennen im Lobby- oder Zwischenrunden-Zustand entfernt werden.",moderationLocked:"Waehrend einer aktiven Runde ist Kicken gesperrt.",ready:"bereit",waiting:"wartet",reconnecting:"verbindet neu",notReady:"nicht bereit",kick:"Kicken",kickPlayer:e=>`Spieler ${e} kicken`,roomCode:"RAUMCODE",join:"Join",lobbyTitle:"Party Lobby",lobbyPlayersTitle:"Spieler in der Lobby",quickStartTitle:"Schnellstart",quickStartLines:["Klick oder Zahlentaste waehlt ein Spiel.","Start danach automatisch oder mit SPACE."],gameSelectionFallback:"Spielauswahl",gameSelectRoundActiveSubtitle:"Die Spieluebersicht ist offen. Solange eine Runde laeuft, bleiben Auswahl und Start gesperrt.",gameSelectAutoReadySubtitle:"Spiel per Maus oder Zahlentaste wechseln. Ready-basierte Runden starten automatisch.",gameSelectClassicSubtitle:"Spiel per Maus oder Zahlentaste wechseln. Standard-Runden starten mit SPACE.",playerStatusTitle:"Spielerstatus",noActiveGameTitle:"Noch kein Spiel aktiv",noActiveGameSelectLine:"Waehle oben eine Spielkarte aus.",noActiveGameRoundActiveLine:"Die aktuelle Runde laeuft noch. Nach dem Ende kannst du hier wieder ein neues Spiel waehlen.",noActiveGameStartLine:"Danach startet die Runde je nach Spiel automatisch ueber Bereitschaft oder klassisch mit SPACE.",playersConnected:(e,n)=>`Spieler verbunden: ${e}/${n}`,activeRoundLockedLine:"Aktive Runde laeuft gerade. Die Auswahl bleibt sichtbar, ist aber bis zum Rundenende gesperrt.",setupChoicePendingLine:"Alle Spieler muessen zuerst ihre Auswahl treffen.",autoReadyLine:"Alle Spieler muessen am Handy bereit sein.",spaceStartLine:"SPACE startet die Runde, sobald genug Spieler verbunden sind.",setupControlsLine:"Dieses Spiel hat Setup-Optionen, die direkt hier gesetzt werden.",afterRoundSwitchLine:"Nach dem Rundenende kannst du hier wieder frei umschalten.",autoStartsWhenReadyLine:"Sobald alle wieder bereit sind, startet die Runde automatisch.",readyVisibleLine:"Bereitschaft und Startstatus bleiben hier sichtbar.",setupFollowsTitle:"Setup folgt",readyToStartTitle:"Startbereit",backToMenu:"Zum Hauptmenue",backToMenuShort:"Menue",gameLobbySubtitle:"Stellt die Runde ein und startet gemeinsam.",gameLobbySetupTitle:"Rundeneinstellungen",characterSelecting:"Charakter waehlt noch",morePlayers:e=>`+${e} weitere Spieler`,errorLabel:"Fehler",roomPrefix:"Raum",hostCreatingRoom:"Raum wird erstellt ...",hostConnecting:"Verbinde Host mit Server ...",scanQr:"QR scannen oder Link am Handy oeffnen",hostPageHint:"Am Handy immer den angezeigten Controller-Link oder QR-Code verwenden.",serverOnline:"Server online",serverOffline:"Server offline",readyNextTitle:"Bereit fuer die naechste Runde",lifecycle:e=>e},en:{showRules:"Szabályok",shuffleTeams:"Csapatok keverése",reconnectingToRoom:"Megszakadt a kapcsolat. Automatikus újracsatlakozás…",connectionFailed:"Nem sikerült csatlakozni a szerverhez",tryAgainOffline:"Nincs kapcsolat. Próbáld újra.",tryAgainTimeout:"Nincs válasz. Próbáld újra.",shellKicker:"Válassz játékot",shellTitle:"Mit játsszunk?",shellSetupKicker:"Beállítások",shellStartRound:"Kör indítása",shellRoundRunning:"A kör fut",shellBackToCatalog:"Vissza a játékokhoz",shellRosterEmpty:"Még nincs itt senki. Olvassátok be a QR-kódot!",shellNeedsPlayers:e=>`Még ${e} játékos kell.`,shellReadyCount:(e,n)=>`${e} / ${n} kész`,roomExpiryTitle:"A szoba hamarosan lejár",roomExpiryBody:e=>`Ez a szoba kb. ${e} perc múlva bezár.`,roomExpiryExtend:"Hosszabbítás +1 órával",roomExpiryExtending:"Hosszabbítás...",roomExpiryExtended:"Szoba meghosszabbítva 1 órával.",roomExpiryCountdown:e=>`A szoba ${e} múlva bezár.`,roundPausedTitle:"Kör szüneteltetve",roundPausedByPlayer:e=>`${e} megnyitotta a host menüt.`,roundPausedByScreen:"A host menü nyitva van.",roundPausedHint:"A játék folytatódik, amint bezárják a menüt.",hostControlRequestTitle:"Átadod az irányítást?",hostControlRequestBody:e=>`${e} szeretné irányítani a TV-t.`,hostControlRequestHint:"A játékválasztás, körindítás és játékoslista átkerül a telefonjára.",hostControlAllow:"Engedélyezés",hostControlDeny:"Elutasítás",hostControlDelegatedTitle:"Telefonos irányítás aktív",hostControlDelegatedBody:e=>`${e} irányítja a TV-t.`,hostControlReclaim:"Visszavétel",languageLabel:"Nyelv",themeLabel:"Téma",themeLight:"Világos",themeDark:"Sötét",phoneController:"Telefonos kontroller",showPhoneController:"Telefonos kontroller mutatása",hide:"Elrejtés",fullscreen:"Teljes képernyő",exitFullscreen:"Kilépés a teljes képernyőből",fpsLabel:"FPS",musicVolumeLabel:"Zene",soundEffectsVolumeLabel:"Hangeffektek",hostControlsTitle:"Host beállítások",hostControlsSubtitle:"Hang, kép, nyelv, játékosok",close:"Bezárás",noGame:"Nincs játék",connected:"Csatlakozva",waitingForRoom:"Várakozás a szobára",offline:"Offline",connectionMissing:"Nincs kapcsolat",players:"Játékosok",playerRange:(e,n)=>`${e}-${n} játékos`,selected:"Kiválasztva",lobby:"Váróterem",connectedShort:"csatlakozva",noPlayersJoined:"Még nem csatlakozott senki.",noPlayersConnected:"Még nincs csatlakozott játékos.",roomListPending:"A játékoslista a szoba létrejötte után jelenik meg.",moderationAllowed:"Játékosok eltávolíthatók a váróteremben vagy körök között.",moderationLocked:"Aktív kör közben nem lehet játékost kirúgni.",ready:"kész",waiting:"várakozik",reconnecting:"újracsatlakozik",notReady:"nincs kész",kick:"Kirúgás",kickPlayer:e=>`${e} eltávolítása`,roomCode:"SZOBAKÓD",join:"Csatlakozás",lobbyTitle:"Buli Váróterem",lobbyPlayersTitle:"Játékosok a szobában",quickStartTitle:"Gyors indítás",quickStartLines:["Kattints vagy nyomj számgombot egy játék kiválasztásához.","Ezután automatikusan vagy SPACE-szel indul a kör."],gameSelectionFallback:"Játékválasztó",gameSelectRoundActiveSubtitle:"A játéklista nyitva van. Kör közben a választás és az indítás zárolva van.",gameSelectAutoReadySubtitle:"Válassz játékot egérrel vagy számgombokkal. A kör automatikusan indul, ha mindenki kész.",gameSelectClassicSubtitle:"Válassz játékot egérrel vagy számgombokkal. Indítás SPACE-szel.",playerStatusTitle:"Játékos állapot",noActiveGameTitle:"Nincs aktív játék",noActiveGameSelectLine:"Válassz egy játékkártyát fent.",noActiveGameRoundActiveLine:"A jelenlegi kör még fut. Amint véget ér, választhatsz új játékot.",noActiveGameStartLine:"Ezután a kör automatikusan vagy SPACE gombbal indul.",playersConnected:(e,n)=>`Csatlakozva: ${e}/${n}`,activeRoundLockedLine:"Aktív kör fut. A választó látható marad, de a kör végéig zárolt.",setupChoicePendingLine:"Minden játékosnak választania kell először.",autoReadyLine:"Minden játékosnak Kész-re kell nyomnia a telefonján.",spaceStartLine:"A SPACE elindítja a kört, ha elég játékos van.",setupControlsLine:"Ennél a játéknál itt állíthatók be a kör részletei.",afterRoundSwitchLine:"A kör végén újra szabadon válthatsz játékot.",autoStartsWhenReadyLine:"Amint mindenki újra kész, a kör automatikusan indul.",readyVisibleLine:"A készültségi állapot itt követhető.",setupFollowsTitle:"Következő: Beállítások",readyToStartTitle:"Indulásra kész",backToMenu:"Vissza a menübe",backToMenuShort:"Menü",gameLobbySubtitle:"Állítsátok be a kört és indulhat a játék!",gameLobbySetupTitle:"Kör beállításai",characterSelecting:"Karakterválasztás",morePlayers:e=>`+${e} további játékos`,errorLabel:"Hiba",roomPrefix:"Szoba",hostCreatingRoom:"Szoba létrehozása ...",hostConnecting:"Csatlakozás a szerverhez ...",scanQr:"Olvasd be a QR-kódot vagy nyisd meg a linket telefonon",hostPageHint:"Telefonon mindig a kijelzett kontroller linket vagy QR-kódot használd.",serverOnline:"Szerver online",serverOffline:"Szerver offline",readyNextTitle:"Készen a következő körre",lifecycle:e=>{switch(e){case"lobby":return"váróterem";case"game_selected":return"kiválasztva";case"round_intro":return"bevezető";case"countdown":return"visszaszámlálás";case"playing":return"játékban";case"locked":return"zárolva";case"result":return"eredmény";case"scoreboard":return"ranglista";case"finished":return"vége";default:return e}}},...zn};function te(e){return En[zt(e)]}const $t={...nn},Tn=new Set(["round_intro","countdown","playing","locked","result","scoreboard","finished"]);function Pn(e){return e?$t[e]??null:null}function Gt(e){if(!e.room)return{kind:"boot"};if(e.sceneOverride==="catalog")return{kind:"shell"};const n=At(e.room),t=Pn(e.room.selectedGameId);return n&&t&&Tn.has(n)?{kind:"game",game:t}:{kind:"shell"}}function Rn(e){return(e==null?void 0:e.roundCompletionMode)==="wait_for_ready"}const mt="opl-shell-styles",An=`
#app {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100dvh;
  overflow: hidden;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  transition: width 120ms ease, height 120ms ease;
}
#app canvas { touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
body.opl-solo-open #app {
  width: calc(100vw - clamp(320px, 32vw, 400px)) !important;
  height: 100dvh !important;
}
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
  top: 0;
  right: 0;
  bottom: 0;
  width: clamp(320px, 32vw, 400px);
  max-width: 100vw;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  background: #0b1024;
  border-left: 2px solid rgba(245, 158, 11, 0.65);
  box-shadow: -12px 0 40px rgba(0, 0, 0, 0.6);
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
  body.opl-solo-open .opl-shell,
  .opl-shell.opl-solo-open {
    padding-right: clamp(320px, 32vw, 400px);
  }
}

.opl-solo-drawer[hidden] { display: none; }

.opl-solo-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 8px 10px;
  box-sizing: border-box;
  background: rgba(15, 23, 42, 0.96);
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
  font-size: 11px;
  font-weight: 900;
  color: #fbbf24;
  flex-wrap: nowrap;
  flex-shrink: 0;
}
.opl-solo-head > span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}
.opl-solo-head > div {
  flex-shrink: 0;
  display: flex;
  gap: 4px;
  align-items: center;
}
.opl-solo-head button {
  white-space: nowrap;
  flex-shrink: 0;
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
    width: 100vw;
    height: 42dvh;
    border-radius: 16px 16px 0 0;
    border-left: none;
    border-right: none;
    border-bottom: none;
    border-top: 2px solid rgba(245, 158, 11, 0.65);
    box-shadow: 0 -12px 36px rgba(0, 0, 0, 0.6);
  }
  body.opl-solo-open #app {
    width: 100vw !important;
    height: 58dvh !important;
  }
  body.opl-solo-open .opl-shell,
  .opl-shell.opl-solo-open {
    padding-right: 0;
    padding-bottom: 42dvh;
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
`;function Mn(){if(document.getElementById(mt))return;const e=document.createElement("style");e.id=mt,e.textContent=An,document.head.appendChild(e)}const It={swords:"M3.5 3.5h3l10 10-3 3-10-10v-3zM20.5 3.5h-3l-4.2 4.2 3 3L20.5 6.5v-3zM6 17l-2.5 2.5M18 17l2.5 2.5M14.5 14.5L17 17l-2 2-2.5-2.5",brush:"M4 20c0-2 1-3 3-3 1.7 0 3 1.3 3 3H4zM10 17l9-9a2.1 2.1 0 0 0-3-3l-9 9",cards:"M9 8.5h7.5a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H9a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 9 8.5zM11 5.6l6.6-1.8a1.5 1.5 0 0 1 1.8 1l2 7.6M12.7 13.4h.01",chat:"M20 12a7 7 0 0 1-7 7H8l-4 3v-4.4A7 7 0 0 1 6.5 6.4 7 7 0 0 1 13 5a7 7 0 0 1 7 7z",cannon:"M3 18h5M5.5 18v-3M8 15l10-6M8 15l-1.5-3L17 6l1.5 3M19 19h2M15 19h2",car:"M4 15h16M5 15l1.6-4.4A2 2 0 0 1 8.5 9h7a2 2 0 0 1 1.9 1.6L19 15M5 15v3M19 15v3M8 18.5h1M15 18.5h1",bird:"M3.5 10.5c3.2-4.5 6.4-4.5 8.5 0 2.1-4.5 5.3-4.5 8.5 0M8 17c2-3 4.2-3 5.8 0",mask:"M4.5 6.5c5-1.6 10-1.6 15 0 0 7-3 12.5-7.5 12.5S4.5 13.5 4.5 6.5zM8.5 11c.9-.8 2.1-.8 3 0M12.5 11c.9-.8 2.1-.8 3 0M10 15.5c1.3.9 2.7.9 4 0",bolt:"M13 3L5 14h6l-1 7 8-11h-6l1-7z",sparkles:"M12 4l1.7 4.3L18 10l-4.3 1.7L12 16l-1.7-4.3L6 10l4.3-1.7L12 4zM18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8z",wand:"M5 19L15 9M15 9l1.5-1.5a2.1 2.1 0 0 1 3 3L18 12M9 4v3M7.5 5.5h3M18 15v2.5M16.75 16.25h2.5",tower:"M8 20V9l4-4 4 4v11M8 20h8M6 20h12M10.5 20v-4h3v4M9 9h6",drama:"M3 4.5h8v6.5a4 4 0 0 1-8 0V4.5zM5.5 7h.01M8.5 7h.01M5.5 9.5c.9.7 2.1.7 3 0M13 8.5h8V15a4 4 0 0 1-8 0V8.5zM15.5 11h.01M18.5 11h.01M15.5 14c.9-.7 2.1-.7 3 0",question:"M9 9a3 3 0 1 1 4.2 2.8c-.8.4-1.2 1-1.2 1.9v.6M12 18h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",ghost:"M5 20V10a7 7 0 0 1 14 0v10l-2.3-1.8L14.4 20 12 18.2 9.6 20l-2.3-1.8L5 20zM9.5 10h.01M14.5 10h.01",hand:"M9 12V5.5a1.5 1.5 0 0 1 3 0V11M12 11V4.5a1.5 1.5 0 0 1 3 0V11M15 11V6.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a5 5 0 0 1-4.3-2.5L6 15.5a1.6 1.6 0 0 1 2.6-1.9L9 14",grid:"M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",puck:"M12 6c4.4 0 8 1.1 8 2.5v7c0 1.4-3.6 2.5-8 2.5s-8-1.1-8-2.5v-7C4 7.1 7.6 6 12 6zM4 8.5c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5",star:"M12 4l2.4 5.2 5.6.7-4.1 3.9 1.1 5.6-5-2.8-5 2.8 1.1-5.6L4 9.9l5.6-.7L12 4z"},jn="star";function $n(e){return typeof e=="string"&&e in It}function Ht(e,n,t){if(n)return`<img src="${n}" alt="" width="${t}" height="${t}" class="opl-glyph-img" />`;const o=$n(e)?e:jn;return`<svg viewBox="0 0 24 24" width="${t}" height="${t}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${It[o]}" /></svg>`}const Gn={catalog:"M4 5h6v6H4zM14 5h6v6h-6zM4 15h6v4H4zM14 15h6v4h-6z",settings:"M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-3-1.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0-1.2-2.9H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.3-3l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 2.9-1.2V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 3 1.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.6 1z",theme:"M12 3v2M12 19v2M5 12H3M21 12h-2M6.3 6.3L4.9 4.9M19.1 19.1l-1.4-1.4M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",crown:"M4 8l3.5 3L12 5l4.5 6L20 8l-1.5 10h-13L4 8z",phone:"M9 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM11 18h2",kick:"M9 9l6 6M15 9l-6 6M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",users:"M15.5 20v-2a3.5 3.5 0 0 0-3.5-3.5H7A3.5 3.5 0 0 0 3.5 18v2M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20.5 20v-2a3.5 3.5 0 0 0-2.6-3.4M16 4.1a3.5 3.5 0 0 1 0 6.8",back:"M15 5l-7 7 7 7",play:"M7 5l11 7-11 7V5z",fullscreen:"M8 4H4v4M16 4h4v4M20 16v4h-4M4 16v4h4",dots:"M6 12h.01M12 12h.01M18 12h.01",check:"M5 12.5l4.5 4.5L19 7"};function Ce(e,n,t=1.7){return`<svg viewBox="0 0 24 24" width="${n}" height="${n}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="${t}" stroke-linecap="round" stroke-linejoin="round"><path d="${Gn[e]}" /></svg>`}const In={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function L(e){return String(e).replace(/[&<>"']/g,n=>In[n]??n)}const Bt={"arena-survivor":{name:"Aréna Túlélő",eyebrow:"AKCIÓ"},buzzwort:{name:"Tabu (Buzzwort)",eyebrow:"SZÓJÁTÉK"},"chaos-kommando":{name:"Káosz-Kommandó",eyebrow:"TAKTIKAI AKCIÓ"},"drift-racer":{name:"Drift Verseny",eyebrow:"VERSENY"},"card-table":{name:"Kártyaasztal",eyebrow:"KÁRTYA"},"magic-arena":{name:"Magic Aréna 3D",eyebrow:"VARÁZSLAT"},"minions-td":{name:"Minions TD",eyebrow:"STRATÉGIA"},"air-hockey":{name:"Léghoki",eyebrow:"PÁRBAJ"},"dungeon-guild":{name:"Dungeon-Gilde 3D",eyebrow:"KALAND"},"dungeon-party":{name:"Dungeon Party",eyebrow:"KOOPERATÍV"},imposter:{name:"Imposztor",eyebrow:"BLÖFF"},"light-trails":{name:"Fénymotorok",eyebrow:"ARCADE"},pantomime:{name:"Pantomim",eyebrow:"MUTOGATÁS"},schattenjagd:{name:"Árnyékvadászat",eyebrow:"AKCIÓ"},"studenten-activity":{name:"Activity Plus",eyebrow:"BULIJÁTÉK"}};function it(e){var n;return((n=Bt[e.id])==null?void 0:n.name)??e.displayName}function Vt(e){var n,t;return((n=Bt[e.id])==null?void 0:n.eyebrow)??ze(((t=e.visual)==null?void 0:t.eyebrow)??"")}const ht={mode:"Játékmód",circuit:"Pálya","engine class":"Géposztály","grand prix (rotate)":"Nagydíj (Váltakozó)",laps:"Körök",track:"Pálya",items:"Tárgyak","ai opponents":"AI ellenfelek","art style":"Vizuális stílus",difficulty:"Nehézség","unlock run":"Kör feloldása",wave:"Hullám",classic:"Klasszikus",rounds:"Körök száma","round count":"Körök száma",time:"Időkorlát",duration:"Időtartam",speed:"Sebesség",teams:"Csapatok","team mode":"Csapatmód",map:"Pálya",arena:"Aréna","score limit":"Célpontszám",points:"Pontszám",goal:"Cél",category:"Kategória",categories:"Kategóriák",language:"Nyelv",weapons:"Fegyverek","friendly fire":"Baráti tűz",bots:"Botok",ai:"Botok",preset:"Előbeállítás",variant:"Változat",fast:"Gyors",normal:"Normál",hard:"Nehéz",easy:"Könnyű",short:"Rövid",medium:"Közepes",long:"Hosszú",standard:"Normál",chaos:"Káosz",random:"Véletlenszerű",all:"Mind",none:"Nincs",off:"Ki",on:"Be",ready:"Kész",confirm:"Megerősítés",start:"Indítás"};function ze(e){const n=String(e??"").trim();if(!n)return"";const t=n.toLowerCase();return ht[t]?ht[t]:n}function qt(e){var t;const n=((t=e.visual)==null?void 0:t.accent)??"#F59E0B";return`--tile-accent:${L(n)};--tile-tint:color-mix(in srgb, ${L(n)} 18%, var(--surface));`}function Hn(e,n){var a,r;const t=Vt(e),o=it(e);return`
    <button type="button" class="opl-tile" style="${qt(e)}"
            data-action="select-game" data-game-id="${L(e.id)}"
            aria-label="${L(o)}">
      <span class="opl-tile-art">${Ht((a=e.visual)==null?void 0:a.icon,(r=e.visual)==null?void 0:r.iconPath,40)}</span>
      <span class="opl-tile-body">
        ${t?`<span class="opl-tile-eyebrow">${L(t)}</span>`:""}
        <span class="opl-tile-name">${L(o)}</span>
        <span class="opl-tile-meta">${Ce("users",13)}${e.minPlayers}–${e.maxPlayers}</span>
      </span>
    </button>
  `}function Bn(e,n,t,o){const a=String(n),r=e.options.map(l=>`
        <button type="button" class="opl-option"
                aria-pressed="${l.id===a?"true":"false"}"
                ${t?"disabled":""}
                data-action="setup-select"
                data-action-key="${L(e.actionKey??e.id)}"
                data-value="${L(l.id)}">
          ${L(ze(l.label))}
        </button>`).join("");return`
    <div class="opl-field">
      <p class="opl-field-label">${L(ze(e.label))}</p>
      <div class="opl-options">${r}</div>
    </div>
  `}function Vn(e,n,t){const o=String(n)===e.onValue,a=o?e.offValue:e.onValue;return`
    <button type="button" class="opl-toggle" aria-pressed="${o?"true":"false"}"
            ${t?"disabled":""}
            data-action="setup-select"
            data-action-key="${L(e.actionKey??e.id)}"
            data-value="${L(a)}"
            ${e.description?`title="${L(e.description)}"`:""}>
      <span class="opl-toggle-box" aria-hidden="true">✓</span>
      <span class="opl-toggle-text">${L(ze(e.label))}</span>
    </button>
  `}function qn(e,n,t){const o=typeof n=="number"?n:Number(n),a=Number.isFinite(o)?o:e.defaultValue,r=L(e.actionKey??e.id),l=(m,h,p)=>`
    <button type="button" ${p||t?"disabled":""}
            data-action="setup-number" data-action-key="${r}"
            data-value="${a+m}" aria-label="${L(e.label)} ${h}">${h}</button>`;return`
    <div class="opl-field">
      <p class="opl-field-label">${L(ze(e.label))}</p>
      <div class="opl-stepper">
        ${l(-e.step,"−",a-e.step<e.min)}
        <output>${a}</output>
        ${l(e.step,"+",a+e.step>e.max)}
      </div>
    </div>
  `}function Fn(e,n,t,o){const a=e.lobbySetup;if(!a)return"";const r=a.fields.filter(f=>on(f,a.fields,n)),l=f=>{const w=n[f.settingKey??f.id]??f.defaultValue;return f.kind==="select"?Bn(f,w,t):f.kind==="toggle"?Vn(f,w,t):qn(f,w,t)},m=[];for(const f of r){const w=f.group??null,v=m[m.length-1],T=w!==null?m.find(S=>S.title===w):(v==null?void 0:v.title)===null?v:void 0;if(T){T.html.push(l(f));continue}m.push({title:w,html:[l(f)]})}const h=m.map(f=>f.title===null?f.html.join(""):`
        <div class="opl-group">
          <p class="opl-group-title">${L(ze(f.title))}</p>
          <div class="opl-group-body">${f.html.join("")}</div>
        </div>
      `).join(""),p=a.confirmation,y=p?n[p.settingKey]===!0:!1,d=p?`<div class="opl-field">
         <div class="opl-options">
           <button type="button" class="opl-option" aria-pressed="${y?"true":"false"}"
                   ${t?"disabled":""}
                   data-action="setup-confirm" data-action-type="${L(p.actionType)}">
             ${L(ze(p.label??"Indítás feloldása"))}
           </button>
         </div>
       </div>`:"",c=e.playerSetup,b=(c==null?void 0:c.kind)==="choice"&&c.assignment==="balanced-random"?`<button type="button" class="opl-option" data-action="setup-confirm" data-action-type="shuffle-player-setup" ${t?"disabled":""}>${L(c.shuffleLabel??te(o).shuffleTeams)}</button>`:"";return h+b+d}function Nn(e,n,t,o){return e?Kn(e,n,t,o):""}function Kn(e,n,t,o){var r,l;const a=te(t);return`
    <section class="opl-open-card" style="${qt(e)}">
      <div class="opl-setup">
        <div class="opl-setup-head">
          <span class="opl-setup-badge">${Ht((r=e.visual)==null?void 0:r.icon,(l=e.visual)==null?void 0:l.iconPath,30)}</span>
          <div class="opl-setup-title">
            <p class="opl-tile-eyebrow">${L(Vt(e)||a.shellSetupKicker)}</p>
            <p class="opl-tile-name" style="font-size:19px;min-height:0">${L(it(e))}</p>
          </div>
          <button type="button" class="opl-back" data-action="back">
            ${Ce("back",15)}${L(a.shellBackToCatalog)}
          </button>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
          <button type="button" data-action="open-solo-controller" class="opl-solo-btn" style="margin-top:0;flex:1;min-width:220px;padding:12px 18px;font-size:14px;">🤖 1 játékos próba (Azonnali indítás)</button>
        </div>
        ${Fn(e,n,o,t)}
      </div>
    </section>
  `}function On(e){return e.games.map(n=>Hn(n)).join("")}function Dn(e){const n=e.trim().split(/\s+/).filter(Boolean);return n.length===0?"?":n.length===1?n[0].slice(0,2).toUpperCase():(n[0][0]+n[1][0]).toUpperCase()}function Wn(e){const n=e.replace("#",""),t=n.length===3?n.split("").map(l=>l+l).join(""):n,o=Number.parseInt(t,16);if(!Number.isFinite(o)||t.length!==6)return"#ffffff";const a=[o>>16&255,o>>8&255,o&255].map(l=>{const m=l/255;return m<=.03928?m/12.92:((m+.055)/1.055)**2.4});return .2126*a[0]+.7152*a[1]+.0722*a[2]>.45?"#1d1d1b":"#ffffff"}function _n(e,n){const t=te(n.language),o=[];e.id===n.hostControlHolderId&&o.push(`<span class="opl-badge opl-badge-crown" title="${L(t.hostControlDelegatedTitle)}">${Ce("crown",16)}</span>`),e.id===n.hostControlRequestId&&o.push(`<span class="opl-badge opl-badge-phone" title="${L(t.hostControlRequestTitle)}">${Ce("phone",16)}</span>`),e.isReady&&o.push(`<span class="opl-badge opl-badge-ready" title="${L(t.ready)}">${Ce("check",16,2.1)}</span>`);const a=n.canKick?`<button type="button" class="opl-kick" data-action="kick" data-player-id="${L(e.id)}" aria-label="${L(t.kickPlayer(e.name))}">${Ce("kick",17)}</button>`:"",r=e.selectedCharacterName?`<span class="opl-field-hint" style="display:block;font-size:11px">${L(e.selectedCharacterName)}</span>`:"";return`
    <div class="opl-player${e.connected?"":" is-offline"}">
      <span class="opl-avatar" style="background:${L(e.color)};color:${Wn(e.color)}">${e.avatar?`<img src="${L(e.avatar)}" alt="" width="30" height="30" style="border-radius:50%;object-fit:cover" />`:L(Dn(e.name))}</span>
      <span class="opl-player-name">${L(e.name)}${r}</span>
      ${o.join("")}
      ${a}
    </div>
  `}function Un(e){const n=te(e.language),t=e.qrDataUrl?`<img class="opl-qr" src="${e.qrDataUrl}" alt="${L(n.scanQr)}" />`:"";return`
    <div class="opl-room-card">
      <p class="opl-room-label">${L(n.roomPrefix)}</p>
      <p class="opl-room-code">${L(e.roomCode)}</p>
      ${t}
      <button type="button" data-action="open-solo-controller" class="opl-solo-btn">📱 1 fős próba (Kontroller)</button>
      <div style="display:flex;gap:6px;margin-top:8px;">
        <button type="button" data-action="add-bot" style="flex:1;padding:6px 8px;border-radius:9px;border:1px solid rgba(56,189,248,0.45);background:rgba(56,189,248,0.14);color:#7dd3fc;font-weight:800;font-size:11px;cursor:pointer;">+1 Bot</button>
        <button type="button" data-action="shuffle-teams" style="flex:1;padding:6px 8px;border-radius:9px;border:1px solid rgba(250,204,21,0.45);background:rgba(250,204,21,0.14);color:#fde047;font-weight:800;font-size:11px;cursor:pointer;">🎲 Csapatok</button>
        <button type="button" data-action="clear-bots" style="flex:1;padding:6px 8px;border-radius:9px;border:1px solid rgba(239,68,68,0.45);background:rgba(239,68,68,0.14);color:#fca5a5;font-weight:800;font-size:11px;cursor:pointer;">🤖 Törlés</button>
      </div>
    </div>
  `}function Jn(e){const n=te(e.language);return e.players.length===0?`<div class="opl-roster-empty">${L(n.shellRosterEmpty)}</div>`:e.players.map(t=>_n(t,e)).join("")}const Ne="data-opl-shell",Xe="opl:open-host-controls",et="opl:toggle-fullscreen",gt={head:"",catalog:"",room:"",roster:"",action:""};function Qn(e){return[e.id,e.name,e.avatar??"",e.color,e.isReady?"1":"0",e.connected?"1":"0",e.selectedCharacterName??""].join(":")}function Zn(e,n){var o;const t=e.room;return{roomCode:(t==null?void 0:t.code)??"----",joinUrl:(t==null?void 0:t.joinUrl)??"",qrDataUrl:n,players:(t==null?void 0:t.players)??[],language:(t==null?void 0:t.language)??e.preferredLanguage,canKick:Mt(t),hostControlHolderId:(t==null?void 0:t.hostControl.holderPlayerId)??null,hostControlRequestId:((o=t==null?void 0:t.hostControl.pendingRequest)==null?void 0:o.playerId)??null}}function ft(e,n){const t=te(n),o=e.room,a=(o==null?void 0:o.players)??[],r=o==null?void 0:o.availableGames.find(h=>h.id===o.selectedGameId);if(Pe(o))return{label:t.shellRoundRunning,icon:"play",enabled:!1,note:null};if(!r)return{label:t.shellStartRound,icon:"play",enabled:!1,note:t.noActiveGameSelectLine};const m=an(r,o==null?void 0:o.selectedGameSettings)-a.length;if(m>0)return{label:t.shellStartRound,icon:"play",enabled:!1,note:t.shellNeedsPlayers(m)};if(Rn(r)){const h=a.filter(p=>p.isReady).length;return{label:t.shellReadyCount(h,a.length),icon:"check",enabled:!1,note:t.autoReadyLine}}return{label:t.shellStartRound,icon:"play",enabled:!0,note:null}}function Yn(e){var ke,ye,xe;Mn();const n=document.createElement("div");n.className="opl-shell",n.hidden=!0,n.innerHTML=`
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
  `,document.body.appendChild(n);const t=document.createElement("aside");t.className="opl-solo-drawer",t.hidden=!0,t.innerHTML=`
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
  `,document.body.appendChild(t);const o=document.createElement("button");o.type="button",o.className="opl-solo-fab",o.hidden=!0,o.textContent="📱 Kontroller",document.body.appendChild(o);const a={"magic-arena":{title:"🧙 Magic Arena — Súgó",steps:["1. Válassz egy akciót (pl. Mozgás, Ütés vagy Varázslat) a kontrolleren!","2. Koppints a cél-hatszögre a kis térképen (ha célpont kell hozzá).","3. Tervezd meg mind a 4 lépést, majd nyomd meg a KÉSZ gombot!"]},"arena-survivor":{title:"⚔️ Aréna Túlélő — Súgó",steps:["1. Mozogj a pályán ujjhúzással, koppintással vagy WASD/Nyilakkal.","2. A hős automatikusan lő — gyűjtsd az XP drágaköveket és aranyat!","3. Szintlépésnél válassz új fegyvert vagy fejlesztést a kontrolleren."]},"drift-racer":{title:"🏎️ Drift Verseny — Súgó",steps:["1. Kormányozz a csúszkával vagy A/D (◀ ▶) billentyűkkel — az auto-gáz segít!","2. Kanyarban tartsd nyomva a Drift (Shift) gombot a turbófeltöltéshez!","3. A felvett tárgyakat a Tárgy (Space) gombbal lőheted ki."]},"light-trails":{title:"🏍️ Fénycsík Aréna — Súgó",steps:["1. A motor folyamatosan halad előre — ne ütközz falnak vagy fénycsíknak!","2. Érintsd meg a pálya bal vagy jobb oldalát (vagy használd a ◀ ▶ gombokat) a kanyarodáshoz!","3. Gyűjts gyorsító és fázis-átlépő bónuszokat a túléléshez."]},"air-hockey":{title:"🏒 Léghoki — Súgó",steps:["1. Húzd az ujjad a pályán (vagy a kontrolleren) az ütő mozgatásához!","2. Védd a saját kapudat, és lődd be a korongot az ellenfél kapujába!","3. Elsőként 5 gólt elérő játékos nyeri a kört."]},"minions-td":{title:"🏰 Toronyvédelem — Súgó",steps:["1. A kontrolleren válassz tornyot, és helyezd le az út menti szabad helyekre!","2. Fejleszd a tornyokat aranyból a hullámok között.","3. Állítsd meg a szörnyhullámokat, mielőtt elérik a várat!"]},schattenjagd:{title:"🕵️ Árnyékvadászat — Súgó",steps:["1. A Nyomozók célja bekeríteni Mr. X-et; Mr. X célja elmenekülni.","2. Lépj a szomszédos csomópontokra közlekedési jegyekkel (taxi/busz/metró)!","3. Minden 3., 8., 13. körben Mr. X helyzete láthatóvá válik."]},"dungeon-party":{title:"🗝️ Kazamata Kaland — Súgó",steps:["1. Minden körben válassz akciót (Harc, Zsákmány, Segítség vagy Képesség)!","2. Ha akciókártyát kapsz, kijátszhatod a társak segítésére vagy akadályozására.","3. Győzzétek le a főellenséget és gyűjtsetek minél több hírnevet!"]},"dungeon-guild":{title:"🛡️ Kazamata Céh — Súgó",steps:["1. Nyisd ki az ajtót a körödben, és harcolj a szörnyekkel vagy gyűjts kincset!","2. Használd a felszerelés- és trükk-kártyáidat a harci erő növeléséhez.","3. Aki először eléri a 10. szintet, megnyeri a játékot!"]},"card-table":{title:"🃏 Kártyaasztal — Súgó",steps:["1. Válaszd ki a kártyajátékot és figyelj a sorodra!","2. A kezedben lévő játszható lapokra koppintva tudsz dobni vagy hívni.","3. Kövesd a fenti állapotjelzőt, hogy mikor ki következik."]},imposter:{title:"🎭 Imposztor — Súgó",steps:["1. A legénység látja a titkos szót, az Imposztor csak egy tippet kap!","2. Adjatok rövid, egyszavas utalásokat a kontrolleren, de ne áruljátok el túl könnyen!","3. A végén szavazzatok arra, ki volt az Imposztor!"]},buzzwort:{title:"💬 Tabu — Súgó",steps:["1. A magyarázó írja körül a képernyőn látható főszót!","2. Tilos kimondani a pirossal jelölt tiltott szavakat!","3. Aki kitalálja, koppints a nevére a pontszerzéshez!"]},pantomime:{title:"🎭 Mutogatás — Súgó",steps:["1. A soron következő játékos némán eljátssza a titkos feladványt!","2. A többiek hangosan találgatnak.","3. Találat esetén koppints a kitaláló nevére a kontrolleren!"]},"studenten-activity":{title:"🎨 Activity Plusz — Súgó",steps:["1. Hajtsd végre a feladatot (Rajz / Mutogatás / Körülírás) az idő lejárta előtt!","2. Rajzolásnál használd az ujjad a rajztáblán.","3. Sikeres találatnál kattints a Kitaláltuk gombra!"]}},r=document.createElement("div");r.className="opl-help-wrap",r.hidden=!0,r.innerHTML=`
    <button type="button" class="opl-help-btn">❓ Súgó</button>
    <div class="opl-help-card">
      <div class="opl-help-head">
        <span class="opl-help-title">Súgó</span>
        <button type="button" class="opl-help-close">✕ Értem</button>
      </div>
      <div class="opl-help-body"></div>
    </div>
  `,document.body.appendChild(r);const l=r.querySelector(".opl-help-btn"),m=r.querySelector(".opl-help-card"),h=r.querySelector(".opl-help-title"),p=r.querySelector(".opl-help-body");let y=!0,d="";const c=()=>{m.style.display=y?"grid":"none"};l.addEventListener("click",()=>{y=!y,c()}),(ke=r.querySelector(".opl-help-close"))==null||ke.addEventListener("click",()=>{y=!1,c()});const b=t.querySelector('[data-section="solo-frame"]'),f=u=>{const g=u.detail;g&&b.contentWindow&&b.contentWindow.postMessage({type:"partybox:solo-input",input:g},window.location.origin)},w=u=>{u.origin!==window.location.origin||!u.data||typeof u.data!="object"||u.data.type==="partybox:solo-ready"&&typeof u.data.playerId=="string"&&(window.__OPL_SOLO_PLAYER_ID__=u.data.playerId)};window.addEventListener("opl:solo-input",f),window.addEventListener("message",w);let v=!1,T=!1,S=!1,E="";const C=u=>{var q,O,$,X,ee,re,ge,se,K;const g=e.getState(),P=(q=g.room)==null?void 0:q.joinUrl;if(!P)return;if(u!==void 0?u:t.hidden){T=!0,v=!0;const N=(O=g.room)==null?void 0:O.availableGames.find(i=>{var s;return i.id===((s=g.room)==null?void 0:s.selectedGameId)}),Ae=((($=g.room)==null?void 0:$.players)??[]).some(i=>!i.id.startsWith("bot_")),le=N&&N.minPlayers>1?Math.max(1,N.minPlayers-(Ae?0:1)):0;N&&le>0&&(((X=g.room)==null?void 0:X.players.length)??0)<le&&e.addBots({targetTotal:le});const Le=(ee=N==null?void 0:N.lobbySetup)==null?void 0:ee.confirmation;N&&Le&&((ge=(re=g.room)==null?void 0:re.selectedGameSettings)==null?void 0:ge[Le.settingKey])!==!0&&e.sendGameHostAction(N.id,{type:Le.actionType});let Me=P;try{const i=new URL(P,window.location.origin);i.searchParams.set("room",((se=g.room)==null?void 0:se.code)??""),i.searchParams.set("solo","1"),i.searchParams.set("lang","en");const s=i.hash?i.hash.includes("solo=1")?i.hash:`${i.hash}&solo=1`:`#join?room=${encodeURIComponent(((K=g.room)==null?void 0:K.code)??"")}&lang=en&solo=1`;Me=`${window.location.origin}${i.pathname}${i.search}${s}`}catch{}b.src!==Me&&(b.src=Me),t.hidden=!1,o.hidden=!0,n.classList.add("opl-solo-open"),document.body.classList.add("opl-solo-open")}else t.hidden=!0,o.hidden=!e.getState().room,n.classList.remove("opl-solo-open"),document.body.classList.remove("opl-solo-open");const V=()=>window.dispatchEvent(new Event("resize"));requestAnimationFrame(V),window.setTimeout(V,150)};o.addEventListener("click",()=>C(!0)),t.addEventListener("click",u=>{var P,G;const g=(P=u.target)==null?void 0:P.closest("[data-action]");if(g){if(g.dataset.action==="close-solo-controller")v=!1,C(!1);else if(g.dataset.action==="solo-exit-game")v=!1,C(!1),window.location.href="/";else if(g.dataset.action==="solo-start-round")e.startRound();else if(g.dataset.action==="popout-solo-controller"){const V=(G=e.getState().room)==null?void 0:G.joinUrl;V&&window.open(V,"partybox_solo_ctrl","width=430,height=780")}}});const A=u=>n.querySelector(`[data-section="${u}"]`),R={kicker:A("kicker"),title:A("title"),open:A("open"),catalog:A("catalog"),room:A("room"),rosterLabel:A("roster-label"),roster:A("roster"),start:A("start"),note:A("note")},_={catalog:n.querySelector('[data-dock="catalog"]'),fullscreen:n.querySelector('[data-dock="fullscreen"]'),settings:n.querySelector('[data-dock="settings"]')};function U(u,g){const P={catalog:u.shellBackToCatalog,fullscreen:document.fullscreenElement?u.exitFullscreen:u.fullscreen,settings:u.shellSetupKicker};for(const[G,V]of Object.entries(P))_[G].setAttribute("aria-label",V),_[G].title=V}let H={...gt},ne=null,W=null,Q=null,J=!1,x=!1;function M(u){!u||u===Q||(Q=u,st.toDataURL(u,{margin:1,width:264,errorCorrectionLevel:"M",color:{dark:Ge.light.color.text,light:Ge.light.color.surfaceRaised}}).then(g=>{x||Q!==u||(W=g,H.room="",I(e.getState()))}).catch(()=>{Q===u&&(Q=null)}))}function I(u){const g=u.room;if(!g)return;const P=g.language??u.preferredLanguage,G=te(P),V=ct(g.theme);U(G),V!==ne&&(hn(n,V),ne=V);const q=g.availableGames.find(N=>N.id===g.selectedGameId),O=Zn(u,W),$=ft(u,P),X=Pe(g);M(g.joinUrl);const ee=`${P}:${(q==null?void 0:q.displayName)??""}`;ee!==H.head&&(H.head=ee,R.kicker.textContent=q?G.shellSetupKicker:G.shellKicker,R.title.textContent=q?it(q):G.shellTitle);const re=[P,g.selectedGameId??"",X?"1":"0",g.availableGames.map(N=>N.id).join(","),JSON.stringify(g.selectedGameSettings??{})].join("|");re!==H.catalog&&(H.catalog=re,R.open.innerHTML=Nn(q,g.selectedGameSettings??{},P,X),R.catalog.hidden=!!q,R.catalog.innerHTML=q?"":On({games:g.availableGames,selectedGameId:g.selectedGameId,settings:g.selectedGameSettings??{}}));const ge=`${g.code}|${W?"1":"0"}|${P}`;ge!==H.room&&(H.room=ge,R.room.innerHTML=Un(O));const se=[P,O.canKick?"1":"0",O.hostControlHolderId??"",O.hostControlRequestId??"",g.players.map(Qn).join(";")].join("|");se!==H.roster&&(H.roster=se,R.rosterLabel.innerHTML=`<span>${L(G.players)}</span><span>${g.players.length}</span>`,R.roster.innerHTML=Jn(O));const K=`${$.label}|${$.enabled?"1":"0"}|${$.note??""}|${u.error??""}`;if(K!==H.action){H.action=K,R.start.innerHTML=`${Ce($.icon,18)}<span>${L($.label)}</span>`,R.start.disabled=!$.enabled;const N=u.error??$.note;R.note.textContent=N??"",R.note.classList.toggle("is-error",!!u.error),R.note.style.display=N?"block":"none"}}function Y(u){u!==J&&(J=u,n.hidden=!u,document.documentElement.setAttribute(Ne,u?"on":"off"),u||(H={...gt},ne=null))}n.addEventListener("click",u=>{var q,O;const g=u.target,P=g==null?void 0:g.closest("[data-action]");if(!P)return;const G=e.getState(),V=((q=G.room)==null?void 0:q.selectedGameId)??null;switch(P.dataset.action){case"select-game":{const $=P.dataset.gameId;$&&e.selectGame($);break}case"back":e.returnToGameSelection();break;case"start-round":e.startRound();break;case"open-solo-controller":C();break;case"add-bot":e.addBots({count:1});break;case"clear-bots":e.clearBots();break;case"shuffle-teams":e.shuffleTeams();break;case"kick":{const $=P.dataset.playerId;$&&e.kickPlayer($);break}case"setup-select":case"setup-number":{const $=P.dataset.actionKey,X=P.dataset.value;if(V&&$&&X!==void 0){const ee=P.dataset.action==="setup-number"?Number(X):X;e.sendGameHostAction(V,{type:"configure-lobby",[$]:ee})}break}case"setup-confirm":{const $=P.dataset.actionType;V&&$&&e.sendGameHostAction(V,{type:$});break}case"show-catalog":window.location.href="/";break;case"toggle-theme":e.setTheme(ct((O=G.room)==null?void 0:O.theme)==="dark"?"light":"dark");break;case"open-settings":window.dispatchEvent(new CustomEvent(Xe));break;case"toggle-fullscreen":window.dispatchEvent(new CustomEvent(et));break}});const oe=u=>{var G;if(!J||u.metaKey||u.ctrlKey||u.altKey)return;const g=document.activeElement;if(g instanceof HTMLInputElement||g instanceof HTMLTextAreaElement)return;if(u.code==="Space"){u.preventDefault(),e.startRound();return}const P=/^Digit([1-9])$/.exec(u.code);if(P){const V=(G=e.getState().room)==null?void 0:G.availableGames[Number(P[1])-1];V&&e.selectGame(V.id)}};window.addEventListener("keydown",oe);const ae=()=>{J&&I(e.getState())};document.addEventListener("fullscreenchange",ae);const F=new URLSearchParams(window.location.search),he=F.get("mode"),ce=(ye=F.get("name"))==null?void 0:ye.trim();if(ce)try{localStorage.setItem("kvizbox_player_name",ce),localStorage.setItem("partybox_guest_name",ce)}catch{}const ue=(xe=F.get("char"))==null?void 0:xe.trim();if(ue)try{localStorage.setItem("pb_ck_char",ue)}catch{}let ve=!1;const He=e.subscribe(u=>{var q,O,$,X,ee,re,ge,se;if(x)return;Y(Xn(u)),o.hidden=!u.room||!t.hidden||J;const g=String(((q=u.game)==null?void 0:q.phase)??(($=(O=u.room)==null?void 0:O.currentRound)==null?void 0:$.phase)??""),P=g==="result"||g==="scoreboard"||g==="finished";if(o.textContent=P?"🛒 Bolt / Tovább":"📱 Kontroller",g!==E&&(E=g,(T||he==="solo")&&!J&&(P&&t.hidden?(S=!0,C(!0)):(g==="playing"||g==="countdown")&&S&&(S=!1,C(!1)))),he==="solo"&&!ve&&((X=u.room)!=null&&X.code)&&((ee=u.room)!=null&&ee.selectedGameId)&&!Pe(u.room)){ve=!0;const K=u.room.availableGames.find(Ae=>{var le;return Ae.id===((le=u.room)==null?void 0:le.selectedGameId)});(K==null?void 0:K.id)==="studenten-activity"&&e.sendGameHostAction(K.id,{type:"configure-lobby",mode:"solo"});const N=(re=K==null?void 0:K.lobbySetup)==null?void 0:re.confirmation;K&&N&&((ge=u.room.selectedGameSettings)==null?void 0:ge[N.settingKey])!==!0&&e.sendGameHostAction(K.id,{type:N.actionType}),C(!0)}v&&!t.hidden&&u.room&&!Pe(u.room)&&(u.room.players??[]).some(K=>!K.id.startsWith("bot_")&&!K.id.startsWith("bot-"))&&ft(u,u.room.language??u.preferredLanguage).enabled&&(v=!1,e.startRound());const G=((se=u.room)==null?void 0:se.selectedGameId)??"";if(!!(u.room&&u.game&&u.game.phase!=="idle"&&G&&G!=="chaos-kommando"&&a[G])){const K=a[G];d!==G&&(d=G,y=!0,h.textContent=K.title,p.innerHTML=K.steps.map(N=>`<div>${L(N)}</div>`).join(""),c()),r.hidden=!1}else r.hidden=!0,d="";J&&I(u)});return()=>{x=!0,He(),window.removeEventListener("keydown",oe),window.removeEventListener("opl:solo-input",f),window.removeEventListener("message",w),document.removeEventListener("fullscreenchange",ae),document.body.classList.remove("opl-solo-open"),document.documentElement.removeAttribute(Ne),t.remove(),o.remove(),r.remove(),n.remove()}}function Xn(e){return Gt(e).kind==="shell"}function bt(e){return!!(e.fullscreenElement??e.webkitFullscreenElement)}async function eo(e){const n=e.documentElement;if(typeof n.requestFullscreen=="function"){await n.requestFullscreen();return}typeof n.webkitRequestFullscreen=="function"&&await n.webkitRequestFullscreen()}async function to(e){if(typeof e.exitFullscreen=="function"){await e.exitFullscreen();return}typeof e.webkitExitFullscreen=="function"&&await e.webkitExitFullscreen()}function no(e){const n=document,t=document.createElement("div");Ie(t),me(t,{position:"fixed",right:k.offset.edge,bottom:`calc(${k.offset.dockBottom} + 64px)`,zIndex:k.zIndex.dock,pointerEvents:"auto",display:"flex",flexDirection:"column",alignItems:"center",gap:"10px",justifyContent:"center"});const a=Et("Vollbild",`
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
  `);t.appendChild(a),document.body.appendChild(t);function r(){var f;const d=e.getState(),c=te(((f=d.room)==null?void 0:f.language)??d.preferredLanguage),b=bt(n);Tt(a,{active:b,label:b?`${c.exitFullscreen} (F)`:`${c.fullscreen} (F)`})}function l(){const d=document.documentElement.getAttribute(Ne)==="on";t.style.display=d?"none":"flex"}async function m(){try{if(bt(n)){await to(n);return}await eo(n)}catch{r()}}function h(d){if(d.repeat)return;const c=d.target,b=c==null?void 0:c.tagName,f=b==="INPUT"||b==="TEXTAREA"||b==="SELECT"||(c==null?void 0:c.isContentEditable)===!0,w=d.key.toLowerCase();if(!f){if(w==="f"){d.preventDefault(),m();return}if(w==="g"){if(!e.getState().room)return;d.preventDefault(),e.returnToGameSelection();return}}}a.addEventListener("click",d=>{d.currentTarget.blur(),m()}),n.addEventListener("fullscreenchange",r),n.addEventListener("webkitfullscreenchange",r),window.addEventListener("keydown",h);const p=()=>{m()};window.addEventListener(et,p);const y=e.subscribe(()=>{r(),l()});return r(),l(),()=>{n.removeEventListener("fullscreenchange",r),n.removeEventListener("webkitfullscreenchange",r),window.removeEventListener("keydown",h),window.removeEventListener(et,p),y(),t.remove()}}function oo(){var y;if(typeof window>"u"||typeof document>"u"||typeof navigator>"u")return()=>{};const e=navigator;if(!((y=e.wakeLock)!=null&&y.request))return()=>{};let n=!0,t=null,o=!1;const a=()=>{t==null||t.removeEventListener("release",a),t=null,n&&document.visibilityState==="visible"&&window.setTimeout(()=>{l()},1e3)},r=()=>{if(!t)return;const d=t;t=null,d.removeEventListener("release",a),d.release().catch(()=>{})},l=async()=>{if(!(!n||document.visibilityState!=="visible"||t||o)){o=!0;try{const d=await e.wakeLock.request("screen");if(!n||document.visibilityState!=="visible"){d.release().catch(()=>{});return}t=d,t.addEventListener("release",a)}catch{t=null}finally{o=!1}}},m=()=>{document.visibilityState==="visible"&&l()},h=()=>{t||l()};l(),document.addEventListener("visibilitychange",m),window.addEventListener("pointerdown",h,{passive:!0}),window.addEventListener("touchstart",h,{passive:!0}),window.addEventListener("keydown",h),window.addEventListener("focus",h),window.addEventListener("pageshow",h);const p=window.setInterval(h,3e4);return()=>{n=!1,document.removeEventListener("visibilitychange",m),window.removeEventListener("pointerdown",h),window.removeEventListener("touchstart",h),window.removeEventListener("keydown",h),window.removeEventListener("focus",h),window.removeEventListener("pageshow",h),window.clearInterval(p),r()}}function ao(e){const n=document.createElement("div");n.setAttribute("role","status"),n.setAttribute("aria-live","polite"),n.style.cssText="position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:10000;padding:10px 20px;border-radius:999px;background:rgba(15,23,42,0.95);border:1px solid rgba(245,158,11,0.55);color:#fde68a;text-align:center;font:700 14px Inter,system-ui,sans-serif;box-shadow:0 12px 32px rgba(0,0,0,0.55);pointer-events:none",document.body.append(n);const t=e.subscribe(o=>{n.hidden=o.connected||!o.room,n.textContent=te(o.preferredLanguage).reconnectingToRoom});return()=>{t(),n.remove()}}const Ft="open-party-lab.host-sound-effects-volume",tt=1,Nt=new WeakSet,Ee=new Set;let We=null;function Kt(e){return Number.isFinite(e)?Math.max(0,Math.min(1,e)):tt}function Ot(){if(typeof window>"u"||typeof window.localStorage>"u")return tt;const e=window.localStorage.getItem(Ft);return e===null?tt:Kt(Number(e))}function ro(e){Nt.add(e)}function lo(){if(typeof AudioNode>"u"||We)return;We=AudioNode.prototype.connect;const e=We,n=function(t,...o){const a=this.context;if(t!==a.destination||Nt.has(a)||typeof OfflineAudioContext<"u"&&a instanceof OfflineAudioContext)return Reflect.apply(e,this,[t,...o]);let r;for(const l of Ee)if(l.context===a){r=l.gain;break}return r||(r=a.createGain(),r.gain.value=Ot(),Ee.add({context:a,gain:r}),Reflect.apply(e,r,[a.destination]),a.addEventListener("statechange",()=>{if(a.state==="closed")for(const l of Ee)l.context===a&&Ee.delete(l)})),Reflect.apply(e,this,[r,...o]),t};AudioNode.prototype.connect=n}function so(e){const n=Kt(e);typeof window<"u"&&typeof window.localStorage<"u"&&window.localStorage.setItem(Ft,String(n));for(const t of Ee){if(t.context.state==="closed"){Ee.delete(t);continue}const o=t.context.currentTime;t.gain.gain.cancelScheduledValues(o),t.gain.gain.setTargetAtTime(n,o,.02)}return n}function Dt(e){var t,o;const n=(t=e.room)==null?void 0:t.selectedGameId;return n?(o=e.room)==null?void 0:o.availableGames.find(a=>a.id===n):void 0}function io(e){var n;return rn((n=Dt(e))==null?void 0:n.hostChrome)}const Wt="lobby",dt="default",yt=["pointerdown","keydown","touchstart"];function nt(e,n){return{...e,bpm:n.bpm??110,rootMidi:n.rootMidi??52,masterGain:n.masterGain??.16}}const Ke={calmFocus:{bars:64,legato:!0,leadPattern:[0,null,null,null,null,null,7,null,null,null,null,null,4,null,null,null,2,null,null,null,null,null,null,null,7,null,null,null,null,null,null,null,4,null,null,null,null,null,9,null,null,null,null,null,7,null,null,null,2,null,null,null,null,null,null,null,0,null,null,null,null,null,null,null],bassPattern:[0,null,null,null,null,null,null,null,7,null,null,null,null,null,null,null],padPattern:[0,null,null,null],barProgression:[0,0,5,5,9,9,5,7,0,0,5,5,9,7,5,0,9,9,5,5,0,0,7,7,5,5,0,9,5,7,0,0,0,5,9,7,5,0,5,7,9,5,0,0,5,9,7,7,5,0,9,9,7,5,0,5,9,7,5,0,5,7,0,0],kickPattern:[],snarePattern:[],hatPattern:[],leadWave:"sine",bassWave:"sine",padWave:"sine",padChordIntervals:[0,7,12,16],leadGain:.038,bassGain:.06,padGain:.1,drumGain:0,lowpassHz:1400},calmReveal:{bars:64,legato:!0,leadPattern:[4,null,null,null,7,null,null,null,12,null,null,null,null,null,7,null,9,null,null,null,null,null,7,null,4,null,null,null,null,null,null,null,7,null,null,null,12,null,null,null,14,null,null,null,12,null,null,null,7,null,null,null,null,null,4,null,0,null,null,null,null,null,null,null],bassPattern:[0,null,null,null,null,null,null,null,7,null,null,null,null,null,null,null],padPattern:[0,null,null,null],barProgression:[0,0,5,5,9,9,7,7,5,5,0,0,9,5,7,0,0,9,5,7,0,9,5,7,5,5,0,0,9,7,0,0,5,9,0,7,5,5,9,7,0,5,9,5,0,0,7,7,9,9,5,0,7,5,9,7,5,0,5,9,7,5,0,0],kickPattern:[.2,0,0,0,0,0,0,0,.12,0,0,0,0,0,0,0],snarePattern:[],hatPattern:[],leadWave:"triangle",bassWave:"sine",padWave:"sine",padChordIntervals:[0,7,12,16],leadGain:.035,bassGain:.055,padGain:.085,drumGain:.06,lowpassHz:1750},lobby:{leadPattern:[0,null,7,null,3,null,10,null,7,null,12,null,10,null,7,null],bassPattern:[0,null,null,null,-5,null,null,null,-2,null,null,null,-5,null,null,null],padPattern:[0,null,3,null],barProgression:[0,-5,-2,3],kickPattern:[1,0,0,0,.7,0,0,0,1,0,0,0,.7,0,0,0],snarePattern:[0,0,0,0,0,0,.7,0,0,0,0,0,0,0,.7,0],hatPattern:[.24,0,.18,0,.22,0,.18,0,.24,0,.18,0,.22,0,.18,0],leadWave:"triangle",bassWave:"sine",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.075,bassGain:.1,padGain:.08,drumGain:.16,lowpassHz:2200},battle:{leadPattern:[0,null,3,null,7,null,10,null,12,null,10,null,7,5,3,null],bassPattern:[0,null,0,null,-5,null,-5,null,-2,null,-2,null,-5,null,-5,null],padPattern:[0,null,-2,null],barProgression:[0,-5,-2,-7],kickPattern:[1,0,.45,0,.8,0,.32,0,1,0,.45,0,.8,0,.32,0],snarePattern:[0,0,0,.12,0,0,.7,0,0,0,0,.12,0,0,.78,0],hatPattern:[.18,.14,.18,.14,.2,.14,.18,.14,.18,.14,.18,.14,.2,.14,.18,.14],leadWave:"square",bassWave:"sawtooth",padWave:"triangle",padChordIntervals:[0,7,10],leadGain:.07,bassGain:.12,padGain:.065,drumGain:.18,lowpassHz:2400},frostfire:{leadPattern:[0,null,3,null,7,null,10,null,7,null,12,null,10,null,3,null],bassPattern:[0,null,null,null,-5,null,null,null,-2,null,null,null,-5,null,null,null],padPattern:[0,null,3,null],barProgression:[0,-5,-2,3],kickPattern:[.72,0,0,0,.42,0,0,0,.72,0,0,0,.42,0,0,0],snarePattern:[0,0,0,0,0,0,.34,0,0,0,0,0,0,0,.34,0],hatPattern:[.08,0,.06,0,.1,0,.06,0,.08,0,.06,0,.1,0,.06,0],leadWave:"triangle",bassWave:"sine",padWave:"sine",padChordIntervals:[0,3,7,12],leadGain:.075,bassGain:.12,padGain:.075,drumGain:.11,lowpassHz:1900},chase:{leadPattern:[0,3,7,10,12,10,7,3,0,3,7,10,12,15,10,7],bassPattern:[0,null,-5,null,0,null,-2,null,0,null,-5,null,0,null,-2,null],padPattern:[0,null,7,null],barProgression:[0,-2,-5,-2],kickPattern:[1,0,.5,0,.85,.3,.42,0,1,0,.5,0,.85,.3,.42,0],snarePattern:[0,0,0,.1,0,0,.76,0,0,0,0,.1,0,0,.76,0],hatPattern:[.22,.18,.22,.18,.22,.18,.22,.18,.22,.18,.22,.18,.22,.18,.22,.18],leadWave:"square",bassWave:"triangle",padWave:"sine",padChordIntervals:[0,5,12],leadGain:.075,bassGain:.115,padGain:.05,drumGain:.18,lowpassHz:2800},arcade:{leadPattern:[0,null,7,12,7,null,10,7,0,null,5,7,10,7,5,null],bassPattern:[0,null,null,0,-5,null,null,-5,-2,null,null,-2,-5,null,null,-5],padPattern:[0,7,5,7],barProgression:[0,-5,-2,0],kickPattern:[1,0,.35,0,.8,0,.35,0,1,0,.35,0,.8,0,.35,0],snarePattern:[0,0,0,0,0,0,.8,0,0,0,0,0,0,0,.8,0],hatPattern:[.24,.1,.2,.1,.24,.1,.2,.1,.24,.1,.2,.1,.24,.1,.2,.1],leadWave:"triangle",bassWave:"square",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.08,bassGain:.11,padGain:.05,drumGain:.18,lowpassHz:3e3},mystery:{leadPattern:[0,null,null,7,null,null,3,null,-2,null,null,5,null,null,3,null],bassPattern:[0,null,null,null,-7,null,null,null,-5,null,null,null,-7,null,null,null],padPattern:[0,null,-5,null],barProgression:[0,-7,-5,-2],kickPattern:[.75,0,0,0,.45,0,0,0,.75,0,0,0,.45,0,0,0],snarePattern:[0,0,0,.08,0,0,.5,0,0,0,0,.08,0,0,.55,0],hatPattern:[.1,0,.08,0,.1,0,.08,0,.1,0,.08,0,.1,0,.08,0],leadWave:"sine",bassWave:"triangle",padWave:"triangle",padChordIntervals:[0,6,12],leadGain:.06,bassGain:.095,padGain:.085,drumGain:.12,lowpassHz:1800},gentle:{leadPattern:[0,null,5,null,7,null,9,null,12,null,9,null,7,null,5,null],bassPattern:[0,null,null,null,-5,null,null,null,0,null,null,null,-2,null,null,null],padPattern:[0,null,5,null],barProgression:[0,-5,0,-2],kickPattern:[.55,0,0,0,.4,0,0,0,.55,0,0,0,.4,0,0,0],snarePattern:[0,0,0,.06,0,0,.35,0,0,0,0,.06,0,0,.35,0],hatPattern:[.08,0,.06,0,.08,0,.06,0,.08,0,.06,0,.08,0,.06,0],leadWave:"sine",bassWave:"sine",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.055,bassGain:.08,padGain:.085,drumGain:.1,lowpassHz:2e3},sports:{leadPattern:[0,7,null,10,12,10,null,7,0,7,null,10,12,15,12,10],bassPattern:[0,null,0,null,-5,null,-5,null,0,null,0,null,-2,null,-2,null],padPattern:[0,7,5,10],barProgression:[0,-5,0,-2],kickPattern:[1,0,.3,0,.9,0,.3,0,1,0,.3,0,.9,0,.3,0],snarePattern:[0,0,0,0,0,0,.82,0,0,0,0,0,0,0,.82,0],hatPattern:[.22,.14,.22,.14,.22,.14,.22,.14,.22,.14,.22,.14,.22,.14,.22,.14],leadWave:"square",bassWave:"sawtooth",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.08,bassGain:.12,padGain:.055,drumGain:.19,lowpassHz:3100},kitchen:{leadPattern:[0,null,4,null,7,null,9,null,12,null,9,null,7,null,4,null],bassPattern:[0,null,null,0,-5,null,null,-5,0,null,null,0,-2,null,null,-2],padPattern:[0,null,7,null],barProgression:[0,-5,0,-2],kickPattern:[.9,0,.28,0,.72,0,.28,0,.9,0,.28,0,.72,0,.28,0],snarePattern:[0,0,0,0,0,0,.72,0,0,0,0,0,0,0,.72,0],hatPattern:[.18,.08,.2,.08,.18,.08,.2,.08,.18,.08,.2,.08,.18,.08,.2,.08],leadWave:"triangle",bassWave:"triangle",padWave:"sine",padChordIntervals:[0,7,12],leadGain:.07,bassGain:.1,padGain:.055,drumGain:.16,lowpassHz:2700},western:{leadPattern:[0,null,7,null,10,null,7,null,0,null,5,null,7,null,3,null],bassPattern:[0,null,0,null,-5,null,-5,null,-2,null,-2,null,-5,null,-5,null],padPattern:[0,null,-2,null],barProgression:[0,-5,-2,-5],kickPattern:[.85,0,.22,0,.7,0,.22,0,.85,0,.22,0,.7,0,.22,0],snarePattern:[0,0,0,0,0,0,.65,0,0,0,0,0,0,0,.65,0],hatPattern:[.12,0,.1,0,.12,0,.1,0,.12,0,.1,0,.12,0,.1,0],leadWave:"triangle",bassWave:"sine",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.07,bassGain:.1,padGain:.055,drumGain:.14,lowpassHz:2100},sugarCountry:{bars:16,leadPattern:[0,null,7,12,null,10,7,null,5,null,7,10,null,7,3,null],bassPattern:[0,null,0,null,-5,null,-5,null,-2,null,-2,null,-5,null,-5,null],padPattern:[0,null,7,null],barProgression:[0,-5,-2,-5,3,-2,-5,0],kickPattern:[.82,0,.18,0,.68,0,.16,0,.82,0,.18,0,.68,0,.16,0],snarePattern:[0,0,0,0,0,0,.62,0,0,0,0,0,0,0,.66,0],hatPattern:[.1,0,.08,0,.12,0,.08,0,.1,0,.08,0,.12,0,.08,0],leadWave:"triangle",bassWave:"sine",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.075,bassGain:.095,padGain:.045,drumGain:.13,lowpassHz:2450},strategy:{leadPattern:[0,null,3,null,7,null,12,null,10,null,7,null,5,null,3,null],bassPattern:[0,null,null,null,-5,null,null,null,-2,null,null,null,-5,null,null,null],padPattern:[0,null,-2,null],barProgression:[0,-5,-2,-5],kickPattern:[.72,0,.16,0,.6,0,.16,0,.72,0,.16,0,.6,0,.16,0],snarePattern:[0,0,0,.05,0,0,.48,0,0,0,0,.05,0,0,.48,0],hatPattern:[.1,0,.08,0,.1,0,.08,0,.1,0,.08,0,.1,0,.08,0],leadWave:"triangle",bassWave:"triangle",padWave:"sine",padChordIntervals:[0,7,10],leadGain:.06,bassGain:.1,padGain:.08,drumGain:.13,lowpassHz:2e3}},vt={[Wt]:nt(Ke.lobby,{bpm:84,rootMidi:52,masterGain:.12}),[dt]:nt(Ke.lobby,{bpm:96,rootMidi:50,masterGain:.12})},ot=new Map;function co(e){return Ke[e]??Ke.lobby}function at(e){var h,p;const n=Dt(e),t=(h=e.game)==null?void 0:h.state,o=t&&typeof t=="object"&&"stage"in t&&typeof t.stage=="string"?t.stage:void 0,a=ln(n==null?void 0:n.audio,(p=e.room)==null?void 0:p.selectedGameSettings,o);if(!n||!a)return null;const r=`${n.id}:${a.profile}:${a.bpm??""}:${a.rootMidi??""}:${a.masterGain??""}:${a.crossfadeSeconds??""}`,l=ot.get(r);if(l)return{id:r,profile:l};const m=nt(co(a.profile),{bpm:a.bpm??100,rootMidi:a.rootMidi??50,masterGain:a.masterGain??.14});return m.crossfadeSeconds=a.crossfadeSeconds,ot.set(r,m),{id:r,profile:m}}function kt(e){return vt[e]??ot.get(e)??vt[dt]}function xt(e){var n,t;return(n=e.room)!=null&&n.selectedGameId?((t=at(e))==null?void 0:t.id)??dt:Wt}function _e(e){return 440*Math.pow(2,(e-69)/12)}function uo(e,n=.18){const t=e.createBuffer(1,Math.max(1,Math.ceil(e.sampleRate*n)),e.sampleRate),o=t.getChannelData(0);for(let a=0;a<o.length;a+=1)o[a]=Math.random()*2-1;return t}function Ue(e,n,t){const o=e.createOscillator(),a=e.createBiquadFilter(),r=e.createStereoPanner(),l=e.createGain(),m=t.attack??.01,h=t.release??.08,p=Math.max(t.time+m,t.time+t.duration-h);o.type=t.wave,o.frequency.setValueAtTime(t.frequency,t.time),a.type="lowpass",a.frequency.setValueAtTime(t.lowpassHz,t.time),r.pan.setValueAtTime(t.pan??0,t.time),l.gain.setValueAtTime(1e-4,t.time),l.gain.linearRampToValueAtTime(t.gain,t.time+m),l.gain.setValueAtTime(t.gain,p),l.gain.exponentialRampToValueAtTime(1e-4,t.time+t.duration),o.connect(a),a.connect(r),r.connect(l),l.connect(n),o.start(t.time),o.stop(t.time+t.duration+.05)}function po(e,n,t,o){const a=e.createOscillator(),r=e.createGain();a.type="sine",a.frequency.setValueAtTime(150,t),a.frequency.exponentialRampToValueAtTime(42,t+.12),r.gain.setValueAtTime(Math.max(.001,o),t),r.gain.exponentialRampToValueAtTime(1e-4,t+.18),a.connect(r),r.connect(n),a.start(t),a.stop(t+.2)}function Je(e,n,t,o){const a=e.createBufferSource(),r=e.createBiquadFilter(),l=e.createStereoPanner(),m=e.createGain();a.buffer=t,r.type="highpass",r.frequency.setValueAtTime(o.highpassHz,o.time),l.pan.setValueAtTime(o.pan??0,o.time),m.gain.setValueAtTime(Math.max(1e-4,o.gain),o.time),m.gain.exponentialRampToValueAtTime(1e-4,o.time+o.duration),a.connect(r),r.connect(l),l.connect(m),m.connect(n),a.start(o.time),a.stop(o.time+o.duration+.02)}async function mo(e){const n=e.bars??8,t=4,o=4,a=t*o,r=n*t*o,l=60/e.bpm/o,m=60/e.bpm,h=l*r,p=44100,y=e.legato?3:0,d=new OfflineAudioContext(2,Math.max(1,Math.ceil((h+y)*p)),p),c=d.createGain(),b=d.createBiquadFilter(),f=d.createDynamicsCompressor(),w=uo(d);c.gain.value=e.masterGain,b.type="lowpass",b.frequency.value=e.lowpassHz,f.threshold.value=-18,f.knee.value=14,f.ratio.value=3.2,f.attack.value=.01,f.release.value=.18,c.connect(b),b.connect(f),f.connect(d.destination);for(let E=0;E<n;E+=1){const C=e.barProgression[E%e.barProgression.length]??0,A=E>=n/2;for(let R=0;R<e.padPattern.length;R+=1){const _=e.padPattern[R];if(_==null)continue;const U=(E*t+R)*m;for(const H of e.padChordIntervals)Ue(d,c,{time:U,duration:m*(e.legato?4.4:A?2.15:1.9),frequency:_e(e.rootMidi+C+_+H),wave:e.padWave,gain:e.padGain/Math.max(1,e.padChordIntervals.length)*(A?1.08:1),lowpassHz:Math.max(700,e.lowpassHz-900),pan:(H-6)/16,attack:e.legato?.5:.08,release:e.legato?.8:A?.34:.28})}}for(let E=0;E<r;E+=1){const C=E*l,A=E%a,R=Math.floor(E/a),_=e.barProgression[R%e.barProgression.length]??0,U=R>=n/2,H=R===n-1,ne=e.bassPattern[A],W=e.leadPattern[E%e.leadPattern.length],Q=e.kickPattern[A]??0,J=e.snarePattern[A]??0,x=e.hatPattern[A]??0;if(ne!=null){const M=A===0?1.12:1;Ue(d,c,{time:C,duration:l*(e.legato?7:2.6),frequency:_e(e.rootMidi-12+_+ne),wave:e.bassWave,gain:e.bassGain*M,lowpassHz:Math.max(420,e.lowpassHz-1150),pan:-.08,attack:.01,release:.12})}if(W!=null){const M=!e.legato&&U&&A%8===0?12:0,I=U&&A>=8?1.08:1;Ue(d,c,{time:C,duration:l*(e.legato?5:U&&A>=12?2.3:1.8),frequency:_e(e.rootMidi+12+_+W+M),wave:e.leadWave,gain:e.leadGain*I,lowpassHz:Math.max(1e3,e.lowpassHz+900),pan:(A+R)%2===0?-.12:.12,attack:e.legato?.035:.008,release:e.legato?.45:.1})}Q>0&&po(d,c,C,e.drumGain*Q*(U?1.04:1)),J>0&&Je(d,c,w,{time:C,gain:e.drumGain*J*.7*(U?1.05:1),duration:.13,highpassHz:1600,pan:.06}),x>0&&Je(d,c,w,{time:C,gain:e.drumGain*x*.34,duration:.05,highpassHz:4800,pan:-.08}),!e.legato&&H&&A>=12&&A%2===1&&Je(d,c,w,{time:C,gain:e.drumGain*.05,duration:.04,highpassHz:5400,pan:.08})}const v=await d.startRendering();if(!y)return v;const T=Math.ceil(h*p),S=d.createBuffer(2,T,p);for(let E=0;E<2;E++){const C=v.getChannelData(E),A=S.getChannelData(E);A.set(C.subarray(0,T));for(let R=T;R<C.length;R++)A[R-T]+=C[R]}return S}class ho{constructor(n){B(this,"bufferCache",new Map);B(this,"unsubscribe");B(this,"visibilityHandler",()=>{var n,t;if(document.hidden){(n=this.audioContext)==null||n.suspend();return}this.unlocked&&((t=this.audioContext)==null||t.resume(),this.syncTrack())});B(this,"audioContext",null);B(this,"masterGain",null);B(this,"currentSource",null);B(this,"currentTrackGain",null);B(this,"currentTrackId",null);B(this,"desiredTrackId");B(this,"unlocked",!1);B(this,"disposed",!1);B(this,"unlockCleanup",null);this.client=n,at(n.getState()),this.desiredTrackId=xt(n.getState()),this.unsubscribe=n.subscribe(t=>{at(t),this.desiredTrackId=xt(t),this.syncTrack()}),this.unlockCleanup=this.installUnlockListeners(),document.addEventListener("visibilitychange",this.visibilityHandler)}dispose(){var n,t,o,a;this.disposed=!0,this.unsubscribe(),(n=this.unlockCleanup)==null||n.call(this),this.unlockCleanup=null,document.removeEventListener("visibilitychange",this.visibilityHandler),this.currentTrackGain&&this.audioContext&&(this.currentTrackGain.gain.cancelScheduledValues(this.audioContext.currentTime),this.currentTrackGain.gain.setTargetAtTime(1e-4,this.audioContext.currentTime,.05)),(t=this.currentSource)==null||t.stop(),this.currentSource=null,this.currentTrackGain=null,(o=this.masterGain)==null||o.disconnect(),this.masterGain=null,(a=this.audioContext)==null||a.close(),this.audioContext=null}installUnlockListeners(){const n=()=>{this.unlockAudio()};for(const t of yt)window.addEventListener(t,n,{passive:!0});return()=>{for(const t of yt)window.removeEventListener(t,n)}}async unlockAudio(){var t;if(this.disposed||this.unlocked)return;await this.ensureAudioContext().resume(),this.unlocked=!0,(t=this.unlockCleanup)==null||t.call(this),this.unlockCleanup=null,await this.syncTrack()}ensureAudioContext(){return this.audioContext&&this.masterGain?this.audioContext:(this.audioContext=new AudioContext,ro(this.audioContext),this.masterGain=this.audioContext.createGain(),this.masterGain.gain.value=Jt(),this.masterGain.connect(this.audioContext.destination),this.audioContext)}applyVolume(n){if(!this.masterGain||!this.audioContext)return;const t=this.audioContext.currentTime;this.masterGain.gain.cancelScheduledValues(t),this.masterGain.gain.setTargetAtTime(n,t,.02)}async syncTrack(){if(!this.unlocked||this.disposed)return;const n=this.ensureAudioContext();if(document.hidden||this.currentTrackId===this.desiredTrackId&&this.currentSource)return;const t=this.desiredTrackId,o=await this.getTrackBuffer(t);if(this.disposed||!this.unlocked||document.hidden||t!==this.desiredTrackId||this.currentTrackId===t&&this.currentSource)return;const a=n.createGain(),r=n.createBufferSource(),l=n.currentTime+.03,m=this.currentSource,h=this.currentTrackGain,p=Math.min(8,Math.max(.1,kt(t).crossfadeSeconds??.45));r.buffer=o,r.loop=!0,a.gain.setValueAtTime(1e-4,n.currentTime),a.gain.linearRampToValueAtTime(1,l+p),r.connect(a),a.connect(this.masterGain),r.onended=()=>{r.disconnect(),a.disconnect()},r.start(l),h&&(h.gain.cancelScheduledValues(n.currentTime),h.gain.setValueAtTime(Math.max(1e-4,h.gain.value||1e-4),n.currentTime),h.gain.linearRampToValueAtTime(1e-4,l+p)),m&&m.stop(l+p+.05),this.currentSource=r,this.currentTrackGain=a,this.currentTrackId=t}getTrackBuffer(n){const t=this.bufferCache.get(n);if(t)return t;const o=kt(n),a=mo(o);return this.bufferCache.set(n,a),a}}const _t="open-party-lab.host-music-volume",rt=.6;let Re=null;function Ut(e){return Number.isFinite(e)?Math.max(0,Math.min(1,e)):rt}function Jt(){if(typeof window>"u"||typeof window.localStorage>"u")return rt;const e=window.localStorage.getItem(_t);return e===null?rt:Ut(Number(e))}function go(e){const n=Ut(e);return typeof window<"u"&&typeof window.localStorage<"u"&&window.localStorage.setItem(_t,String(n)),Re==null||Re.applyVolume(n),n}function fo(e){if(typeof window>"u"||typeof document>"u")return()=>{};const n=new ho(e);return Re=n,()=>{Re===n&&(Re=null),n.dispose()}}const bo={boot:"BootScene"};function yo(e,n){var h;const t=new yn(e,"host-router","host-router");let o=null,a=null,r=null;const l=document.createElement("div");l.dataset.hostGameSurface="",Object.assign(l.style,{position:"fixed",inset:"0",display:"none",overflow:"hidden"}),(h=document.getElementById("app"))==null||h.appendChild(l);const m=n.subscribe(p=>{var w,v,T,S,E;const y=performance.now(),d=Gt(p),c=d.kind==="game"&&!d.game.mountDom?d.game.sceneKey??null:d.kind==="boot"?bo.boot:null,b=d.kind==="game"&&d.game.mountDom?d.game:null,f=c!==o;(b==null?void 0:b.id)!==a&&(r==null||r(),r=null,l.replaceChildren(),a=(b==null?void 0:b.id)??null,b!=null&&b.mountDom&&(r=b.mountDom(l,n))),l.style.display=b?"block":"none";for(const C of e.scene.getScenes(!0))C.scene.key!==c&&e.scene.stop(C.scene.key);c&&!e.scene.isActive(c)&&e.scene.start(c),o=c,e.canvas.style.visibility=c?"visible":"hidden",t.sample({timingsMs:{route:performance.now()-y},counters:{activeScenes:e.scene.getScenes(!0).length,players:((w=p.room)==null?void 0:w.players.length)??0},tags:{roomCode:((v=p.room)==null?void 0:v.code)??null,gameId:((T=p.room)==null?void 0:T.selectedGameId)??null,phase:((S=p.game)==null?void 0:S.phase)??((E=p.room)==null?void 0:E.lifecycle)??null,sceneKey:b?`dom:${b.id}`:c??"shell"},flags:{sceneChanged:f}})});return()=>{t.clear(),m(),r==null||r(),l.remove()}}const vo={connected:!1,room:null,game:null,scoreboard:null,error:null,preferredLanguage:Ln(),preferredLobbyScreen:null,sceneOverride:null};function ko(e,n){return!e||e.currentRound?n==="catalog"?"catalog":null:"catalog"}var wt;class xo{constructor(n,t=null){B(this,"listeners",new Set);B(this,"socket");B(this,"state",vo);B(this,"roomRequested",!1);B(this,"autoGameApplied",!1);B(this,"submittedRoundKeys",new Set);B(this,"requestedGameId",typeof window<"u"&&((wt=new URLSearchParams(window.location.search).get("game"))==null?void 0:wt.trim())||null);B(this,"listenersBound",!1);B(this,"notifyScheduled",!1);B(this,"serverClock",new sn);B(this,"stopClockSync");B(this,"themeChanged",!1);this.serverUrl=n,this.requestedRoomCode=t,this.socket=bn(n,{path:"/opl/socket.io",autoConnect:!1,timeout:5e3,reconnection:!0,reconnectionAttempts:1/0,reconnectionDelay:500,reconnectionDelayMax:3e3,transports:["websocket","polling"],tryAllTransports:!0})}connect(){if(this.listenersBound){this.socket.connect();return}this.listenersBound=!0,typeof document<"u"&&(document.documentElement.lang=this.state.preferredLanguage),this.socket.on("server:hello",({serverTime:t})=>{this.serverClock.initialize(t)}),this.socket.on("connect",()=>{var t;(t=this.stopClockSync)==null||t.call(this),this.stopClockSync=dn(this.serverClock,o=>{this.socket.timeout(3e3).emit("server:time",{},(a,r)=>{a||o(r)})}),this.updateState({connected:!1,error:null}),this.requestHostRoom()}),this.socket.on("disconnect",t=>{var o;(o=this.stopClockSync)==null||o.call(this),this.roomRequested=!1,this.updateState({connected:!1}),t==="io server disconnect"&&this.socket.connect()}),this.socket.on("connect_error",t=>{this.updateState({connected:!1,error:`${te(this.state.preferredLanguage).connectionFailed}: ${t.message}`})}),this.socket.on("room:state",({room:t})=>{qe(t.language),this.themeChanged=ut(t.theme)||this.themeChanged,this.updateState({room:t,preferredLanguage:t.language,game:t.currentRound?this.state.game:null,preferredLobbyScreen:ko(t,this.state.preferredLobbyScreen),sceneOverride:t&&!Pe(t)?this.state.sceneOverride:null}),!this.autoGameApplied&&!t.selectedGameId&&this.tryAutoSelectGame(t)}),this.socket.on("game:state",({game:t})=>{this.updateState({game:t}),this.maybeSubmitPartyBoxLeaderboard(t)}),this.socket.on("game:patch",t=>{const o=wo(this.state.game,t);o&&this.updateState({game:o})}),this.socket.on("scoreboard:state",t=>{this.updateState({scoreboard:t})}),this.socket.on("room:error",({message:t})=>{this.updateState({error:t})}),this.socket.on("room:closed",({message:t})=>{this.requestedRoomCode=null,this.autoGameApplied=!1,this.updateState({room:null,game:null,scoreboard:null,error:t}),this.socket.connected&&setTimeout(()=>this.requestHostRoom(),600)});const n=()=>{document.visibilityState==="visible"&&!this.socket.connected&&this.socket.connect()};window.addEventListener("online",n),document.addEventListener("visibilitychange",n),this.socket.connect()}subscribe(n){return this.listeners.add(n),n(this.state),()=>this.listeners.delete(n)}getState(){return this.state}consumeThemeChange(){const n=this.themeChanged;return this.themeChanged=!1,n}setTheme(n){var o;const t=(o=this.state.room)==null?void 0:o.code;t&&this.socket.emit("room:set-theme",{roomCode:t,theme:n},a=>{if(!a.ok){this.updateState({error:a.error});return}ut(a.data.room.theme),this.themeChanged=!0,this.updateState({room:a.data.room,error:null})})}selectGame(n){var o;const t=(o=this.state.room)==null?void 0:o.code;t&&(this.updateState({sceneOverride:null,preferredLobbyScreen:"catalog",error:null}),this.socket.emit("game:select",{roomCode:t,gameId:n}))}sendGameHostAction(n,t){var a;const o=(a=this.state.room)==null?void 0:a.code;o&&this.socket.emit("game:host-action",{roomCode:o,gameId:n,action:t})}addBots(n={}){var o;const t=(o=this.state.room)==null?void 0:o.code;t&&this.socket.emit("room:add-bots",{roomCode:t,...n},a=>{a!=null&&a.ok&&this.updateState({room:a.data.room,error:null})})}clearBots(){var t;const n=(t=this.state.room)==null?void 0:t.code;n&&this.socket.emit("room:clear-bots",{roomCode:n},o=>{o!=null&&o.ok&&this.updateState({room:o.data.room,error:null})})}shuffleTeams(){var t;const n=(t=this.state.room)==null?void 0:t.code;n&&this.socket.emit("room:shuffle-teams",{roomCode:n},o=>{o!=null&&o.ok&&this.updateState({room:o.data.room,error:null})})}maybeSubmitPartyBoxLeaderboard(n){if(n.phase!=="finished"&&n.phase!=="result"&&n.phase!=="scoreboard")return;const t=this.state.room;if(!t)return;const o=`${t.code}:${n.gameId}:${n.roundNumber}`;if(this.submittedRoundKeys.has(o))return;this.submittedRoundKeys.add(o);const a=t.players.filter(l=>!l.id.startsWith("bot_"));if(a.length===0)return;const r=Math.max(...t.players.map(l=>l.score??0),0);for(const l of a){const m=Math.max(0,Math.round(l.score??0)),h=m>0&&m>=r;fetch(`/api/game-leaderboard/${encodeURIComponent(`opl_${n.gameId}`)}/submit`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:l.name,score:m,won:h})}).catch(()=>{})}}setLanguage(n){var o;qe(n),this.updateState({preferredLanguage:n});const t=(o=this.state.room)==null?void 0:o.code;t&&this.socket.emit("room:set-language",{roomCode:t,language:n},a=>{if(!a.ok){this.updateState({error:a.error});return}qe(a.data.room.language),this.updateState({room:a.data.room,preferredLanguage:a.data.room.language,error:null})})}resolveHostControl(n,t){var a;const o=(a=this.state.room)==null?void 0:a.code;o&&this.socket.emit("host-control:resolve",{roomCode:o,playerId:n,grant:t},r=>{if(!r.ok){this.updateState({error:r.error});return}this.updateState({room:r.data.room,error:null})})}reclaimHostControl(){var t;const n=(t=this.state.room)==null?void 0:t.code;n&&this.socket.emit("host-control:release",{roomCode:n},o=>{if(!o.ok){this.updateState({error:o.error});return}this.updateState({room:o.data.room,error:null})})}getServerTime(){return this.serverClock.now()}async extendRoomLifetime(){var o,a;const n=(o=this.state.room)==null?void 0:o.code,t=te(((a=this.state.room)==null?void 0:a.language)??this.state.preferredLanguage);return!n||!this.socket.connected?t.tryAgainOffline:new Promise(r=>{this.socket.timeout(8e3).emit("room:extend-lifetime",{roomCode:n},(l,m)=>{if(l){r(t.tryAgainTimeout);return}if(!m.ok){r(m.error);return}this.updateState({room:m.data.room,error:null}),r(null)})})}kickPlayer(n){var o;const t=(o=this.state.room)==null?void 0:o.code;t&&this.socket.emit("player:kick",{roomCode:t,playerId:n},a=>{if(!a.ok){this.updateState({error:a.error});return}this.updateState({room:a.data.room,error:null})})}startRound(){const n=this.state.room,t=n==null?void 0:n.code;if(!t)return;const o=this.getSelectedGame();if((o==null?void 0:o.roundCompletionMode)==="wait_for_ready"){this.updateState({sceneOverride:null});return}this.updateState({sceneOverride:null}),this.socket.emit("round:start",{roomCode:t})}async savePerfLog(n){try{const t=await fetch(new URL("/debug/perf-log",this.serverUrl),{method:"POST",headers:{"content-type":"application/json; charset=utf-8"},body:JSON.stringify(n)}),o=await t.json();return t.ok?{ok:!0,file:o.file}:{ok:!1,error:o.error??`HTTP ${t.status}`}}catch(t){return{ok:!1,error:t instanceof Error?t.message:"Unbekannter Fehler"}}}returnToGameSelection(){const n=this.state.room;if(!n)return;const t=(o=n)=>{this.socket.emit("game:select",{roomCode:o.code,gameId:null}),this.updateState({room:{...o,selectedGameId:null,currentRound:null},game:null,sceneOverride:"catalog",preferredLobbyScreen:"catalog",error:null})};if(n.currentRound&&n.currentRound.phase!=="finished"){this.socket.emit("round:abort",{roomCode:n.code},o=>{if(!o.ok){this.updateState({error:o.error});return}t(o.data.room)});return}t()}updateState(n){this.state={...this.state,...n},n.preferredLanguage&&typeof document<"u"&&(document.documentElement.lang=n.preferredLanguage),this.scheduleNotifyListeners()}scheduleNotifyListeners(){if(this.notifyScheduled)return;this.notifyScheduled=!0;const n=()=>{this.notifyScheduled=!1;for(const t of this.listeners)t(this.state)};if(typeof window<"u"&&typeof window.requestAnimationFrame=="function"){window.requestAnimationFrame(n);return}setTimeout(n,0)}requestHostRoom(){var o;if(this.roomRequested)return;this.roomRequested=!0;const n=this.socket.id,t=((o=this.state.room)==null?void 0:o.code)??this.requestedRoomCode??void 0;this.socket.timeout(8e3).emit("room:create",{hostName:"PartyBox",language:this.state.preferredLanguage,roomCode:t},(a,r)=>{if(this.socket.id===n){if(this.roomRequested=!1,a){this.socket.connected&&setTimeout(()=>this.requestHostRoom(),2e3);return}if(!r.ok){if(this.requestedRoomCode&&!this.state.room){this.requestedRoomCode=null,setTimeout(()=>this.requestHostRoom(),100);return}this.updateState({error:r.error});return}if(qe(r.data.room.language),typeof window<"u"){const l=new URLSearchParams(window.location.search);l.set("room",r.data.room.code);const m=window.location.pathname.startsWith("/opl")?"/opl/host":"/host";window.history.replaceState(null,"",`${m}?${l.toString()}`)}this.updateState({connected:!0,room:r.data.room,preferredLanguage:r.data.room.language,error:null}),this.tryAutoSelectGame(r.data.room)}})}tryAutoSelectGame(n){this.autoGameApplied||n.selectedGameId||!this.requestedGameId||n.availableGames.some(t=>t.id===this.requestedGameId)&&(this.autoGameApplied=!0,this.selectGame(this.requestedGameId))}getSelectedGame(){const n=this.state.room;if(n!=null&&n.selectedGameId)return n.availableGames.find(t=>t.id===n.selectedGameId)}}function wo(e,n){var a;if(!e||n.replace||n.gameId!==e.gameId||n.roundNumber!==e.roundNumber||n.phase!==e.phase)return null;const t=(a=$t[n.gameId])==null?void 0:a.applyHostPatch;if(!t)return null;const o=t(e.state,n.patch);return o==null?null:{...e,updatedAt:n.updatedAt,message:n.message,state:o}}function So(e){return!e.room}function Co(e){const n=document.createElement("aside");Ie(n),me(n,{position:"fixed",top:k.offset.edge,left:k.offset.edge,zIndex:k.zIndex.join,maxWidth:"min(320px, calc(100vw - 24px))",pointerEvents:"auto",display:"grid",gap:"10px"});let t=!1;const o=document.createElement("button");o.type="button",o.title="Handy-Controller anzeigen",o.setAttribute("aria-label","Handy-Controller anzeigen"),o.innerHTML=`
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
  `,me(o,{display:"none",justifySelf:"start",width:"44px",height:"44px",padding:"0",border:k.border.subtle,borderRadius:k.radius.pill,background:"var(--surface)",boxShadow:k.shadow.dock,color:"var(--accent-strong)",fontFamily:"var(--font-display)",fontSize:"16px",cursor:"pointer",placeItems:"center",touchAction:"manipulation"}),n.appendChild(o);const a=Oe("paper");n.appendChild(a);const r=document.createElement("div");r.style.display="flex",r.style.alignItems="center",r.style.justifyContent="space-between",r.style.gap="12px",a.appendChild(r);const l=document.createElement("strong");l.textContent="Handy-Controller",l.style.fontSize="20px",r.appendChild(l);const m=Te("Verstecken");m.style.background="var(--surface-muted)",r.appendChild(m);const h=document.createElement("p");h.style.margin="0",h.style.fontSize="14px",h.style.lineHeight="1.4",a.appendChild(h);const p=Ye("paper");p.style.fontSize="34px",p.style.fontWeight="900",p.style.letterSpacing="0.18em",p.style.textAlign="center",p.style.padding="8px 10px",a.appendChild(p);const y=document.createElement("canvas");y.style.width="100%",y.style.height="auto",y.style.borderRadius=k.radius.section,y.style.background=Ge.light.color.surfaceRaised,y.style.border=k.border.subtle,y.style.padding="10px",a.appendChild(y);const d=document.createElement("a");d.target="_blank",d.rel="noreferrer",d.style.fontSize="12px",d.style.lineHeight="1.4",d.style.color="var(--accent-strong)",d.style.wordBreak="break-all",a.appendChild(d);const c=document.createElement("small");c.textContent="Am Handy immer den angezeigten Controller-Link oder QR-Code verwenden.",c.style.color="var(--muted)",c.style.lineHeight="1.4",a.appendChild(c);function b(w){n.style.display=w?"grid":"none",n.style.pointerEvents=w?"auto":"none",n.style.left=t?"":k.offset.edge,n.style.right=t?k.offset.edge:"",n.style.justifyItems=t?"end":"stretch",o.style.display=w&&t?"grid":"none",a.style.display=w&&!t?"grid":"none"}o.addEventListener("click",()=>{t=!1,b(!0)}),m.addEventListener("click",()=>{t=!0,b(!0)}),document.body.appendChild(n);const f=e.subscribe(w=>{const v=w.room,T=So(w),S=te((v==null?void 0:v.language)??w.preferredLanguage);if(o.title=S.showPhoneController,o.setAttribute("aria-label",S.showPhoneController),l.textContent=S.phoneController,m.textContent=S.hide,c.textContent=S.hostPageHint,b(T),!v){h.textContent=w.connected?S.hostCreatingRoom:S.hostConnecting,p.textContent="----",y.style.display="none",d.style.display="none",c.style.display="none",d.textContent="",d.removeAttribute("href");const E=y.getContext("2d");E==null||E.clearRect(0,0,y.width,y.height);return}p.style.display=io(w).roomCode?"block":"none",T&&(h.textContent=S.scanQr,p.textContent=v.code,y.style.display="block",d.style.display="block",c.style.display="block",d.textContent=v.joinUrl,d.href=v.joinUrl,st.toCanvas(y,v.joinUrl,{margin:1,width:176,color:{dark:Ge.light.color.text,light:Ge.light.color.surfaceRaised}}))});return()=>{f(),n.remove()}}function zo(e){const n=document.createElement("div");me(n,{position:"fixed",top:k.offset.edge,left:"50%",transform:"translateX(-50%)",zIndex:k.zIndex.controls,display:"none",width:"min(460px, calc(100vw - 32px))",pointerEvents:"auto"});const t=Oe("paper");t.style.gap="10px",n.appendChild(t);const o=document.createElement("strong");o.style.fontFamily="var(--font-display)",o.style.fontSize="20px",t.appendChild(o);const a=document.createElement("p");a.style.margin="0",a.style.fontSize="15px",a.style.lineHeight="1.4",t.appendChild(a);const r=document.createElement("small");r.style.color="var(--muted)",r.style.lineHeight="1.4",t.appendChild(r);const l=document.createElement("div");l.style.display="flex",l.style.gap="8px",l.style.flexWrap="wrap",t.appendChild(l);const m=Te("","accent"),h=Te("","neutral");l.append(m,h);let p=null;m.addEventListener("click",()=>{p&&e.resolveHostControl(p,!0)}),h.addEventListener("click",()=>{p&&e.resolveHostControl(p,!1)}),document.body.appendChild(n);const y=e.subscribe(d=>{var w,v,T;const c=te(((w=d.room)==null?void 0:w.language)??d.preferredLanguage),b=((v=d.room)==null?void 0:v.hostControl.pendingRequest)??null,f=((T=d.room)==null?void 0:T.pausedBy)??null;if(p=(b==null?void 0:b.playerId)??null,b){n.style.display="block",l.style.display="flex",o.textContent=c.hostControlRequestTitle,a.textContent=c.hostControlRequestBody(b.playerName),r.textContent=c.hostControlRequestHint,m.textContent=c.hostControlAllow,h.textContent=c.hostControlDeny;return}if(f){n.style.display="block",l.style.display="none",o.textContent=c.roundPausedTitle,a.textContent=f.playerName?c.roundPausedByPlayer(f.playerName):c.roundPausedByScreen,r.textContent=c.roundPausedHint;return}n.style.display="none"});return()=>{y(),n.remove()}}const Qt="open-party-lab.host-fps",je="open-party-lab.host-controls-open",Lo=[30,60];function De(){return typeof window<"u"&&typeof window.localStorage<"u"}function Eo(e,n){if(!De())return n;const t=Number(window.localStorage.getItem(e));return Number.isFinite(t)?t:n}function To(e,n){De()&&window.localStorage.setItem(e,String(n))}function Po(e,n){if(!De())return n;const t=window.localStorage.getItem(e);return t===null?n:t==="1"}function Fe(e,n){De()&&window.localStorage.setItem(e,n?"1":"0")}function Ro(e){return e>=60?60:30}function Zt(){return Ro(Eo(Qt,30))}function Yt(e){return e===60?{fpsLimit:0,targetFps:60,hasFpsLimit:!1,limitRateMs:0,targetDeltaMs:1e3/60,smoothStep:!0}:{fpsLimit:30,targetFps:30,hasFpsLimit:!0,limitRateMs:1e3/30,targetDeltaMs:1e3/30,smoothStep:!1}}function Ao(e){const n=Yt(e);return{target:n.targetFps,limit:n.fpsLimit,min:20,smoothStep:n.smoothStep,forceSetTimeOut:!1}}function lt(e,n){var a,r,l;const t=Yt(n),o=e.loop;o.fpsLimit=t.fpsLimit,o.targetFps=t.targetFps,o.hasFpsLimit=t.hasFpsLimit,o._limitRate=t.limitRateMs,o._target=t.targetDeltaMs,o.smoothStep=t.smoothStep,(a=o.resetDelta)==null||a.call(o),o.running&&((r=o.sleep)==null||r.call(o),(l=o.wake)==null||l.call(o,!0))}function Mo(e,n){let t=!1,o=Po(je,!1),a=Zt(),r=n.getState();const l=document.createElement("aside");Ie(l),me(l,{position:"fixed",right:k.offset.edge,bottom:k.offset.dockBottom,zIndex:k.zIndex.controls,pointerEvents:"none",display:"flex",flexDirection:"column",alignItems:"flex-end",gap:"12px"});const h=Et("Host-Steuerung",`
    <svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">
      <path d="M9.7 4.2 12 2.9l2.3 1.3.7 2.1 2.2.5 1.3 2.3-1.5 1.7.1 2.4 1.4 1.8-1.3 2.3-2.2.5-.7 2.1L12 21.1l-2.3-1.3-.7-2.1-2.2-.5-1.3-2.3 1.4-1.8.1-2.4-1.5-1.7 1.3-2.3 2.2-.5.7-2.1Z" />
      <circle cx="12" cy="12" r="3.35" />
      <path d="M12 8.65v1.2M15.35 12h-1.2M12 15.35v-1.2M8.65 12h1.2" opacity="0.78" />
    </svg>
  `);h.style.pointerEvents="auto",l.appendChild(h);const p=Oe("dark");me(p,{pointerEvents:"auto",display:o?"grid":"none",width:"min(396px, calc(100vw - 24px))",maxHeight:"calc(100vh - 32px)",overflowY:"auto"}),l.insertBefore(p,h);const y=document.createElement("div");y.style.display="flex",y.style.alignItems="start",y.style.justifyContent="space-between",y.style.gap="12px",p.appendChild(y);const d=document.createElement("div");d.style.display="grid",d.style.gap="4px",y.appendChild(d);const c=document.createElement("strong");c.textContent="Host-Steuerung",c.style.fontFamily=z.titleFont,c.style.fontSize="20px",c.style.letterSpacing="0.02em",d.appendChild(c);const b=document.createElement("div");b.style.fontSize="12px",b.style.color="var(--muted)",b.textContent="FPS, Spieler und Schnellzugriff",d.appendChild(b);const f=Te("Schliessen");y.appendChild(f);const w=document.createElement("div");w.style.display="grid",w.style.gridTemplateColumns="1fr auto",w.style.gap="10px",p.appendChild(w);const v=Ye("dark");v.style.padding="10px 12px",v.style.fontFamily=z.monoFont,v.style.fontSize="26px",v.style.fontWeight="800",v.style.letterSpacing="0.14em",v.style.textAlign="center",v.style.display="flex",v.style.alignItems="center",v.style.justifyContent="space-between",v.style.gap="12px",v.style.gridColumn="1 / -1",w.appendChild(v);const T=document.createElement("span");T.style.minWidth="0",T.style.overflowWrap="anywhere",v.appendChild(T);const S=document.createElement("img");S.width=132,S.height=132,me(S,{display:"none",flexShrink:"0",background:"#ffffff"}),v.appendChild(S);let E=null;const C=Ye("dark");C.style.display="grid",C.style.alignContent="center",C.style.justifyItems="end",C.style.padding="10px 12px",C.style.fontSize="12px",C.style.color="var(--muted)",C.style.textAlign="right",C.style.whiteSpace="pre-line",C.style.gridColumn="1 / -1",w.appendChild(C);const A=Te("","neutral");p.appendChild(A),A.addEventListener("click",()=>{n.returnToGameSelection(),o=!1,Fe(je,!1),le()});const R=document.createElement("section");R.style.display="grid",R.style.gap="8px",p.appendChild(R);const _=document.createElement("div");_.textContent="FPS",_.style.fontSize="12px",_.style.letterSpacing="0.12em",_.style.textTransform="uppercase",_.style.color="var(--muted)",R.appendChild(_);const U=document.createElement("div");U.style.display="grid",U.style.gridTemplateColumns="repeat(2, minmax(0, 1fr))",U.style.gap="8px",R.appendChild(U);const H=new Map;for(const i of Lo){const s=document.createElement("button");s.type="button",s.textContent=`${i}`,s.style.padding="14px 12px",s.style.borderRadius="16px",s.style.border=k.border.subtle,s.style.background=z.panelMuted,s.style.color=z.text,s.style.fontFamily=z.titleFont,s.style.fontSize="18px",s.style.fontWeight="800",s.style.letterSpacing="0.06em",s.style.cursor="pointer",s.style.minHeight="52px",U.appendChild(s),H.set(i,s),s.addEventListener("click",()=>{a!==i&&(a=i,To(Qt,i),lt(e,i),le())})}const ne=document.createElement("section");ne.style.display="grid",ne.style.gap="8px",p.appendChild(ne);const W=document.createElement("div");W.style.display="flex",W.style.alignItems="baseline",W.style.justifyContent="space-between",W.style.gap="12px",ne.appendChild(W);const Q=document.createElement("div");Q.style.fontSize="12px",Q.style.letterSpacing="0.12em",Q.style.textTransform="uppercase",Q.style.color="var(--muted)",W.appendChild(Q);const J=document.createElement("output");J.style.fontFamily=z.monoFont,J.style.fontSize="16px",J.style.color=z.text,W.appendChild(J);const x=document.createElement("input");x.type="range",x.min="0",x.max="100",x.step="5",x.value=String(Math.round(Jt()*100)),x.style.width="100%",x.style.minHeight="40px",x.style.accentColor=z.accent,x.style.cursor="pointer",ne.appendChild(x);function M(){const i=Number(x.value);J.textContent=i===0?"—":`${i}%`}x.addEventListener("input",()=>{go(Number(x.value)/100),M()}),M();const I=document.createElement("section");I.style.display="grid",I.style.gap="8px",p.appendChild(I);const Y=document.createElement("div");Y.style.display="flex",Y.style.alignItems="baseline",Y.style.justifyContent="space-between",Y.style.gap="12px",I.appendChild(Y);const oe=document.createElement("div");oe.style.fontSize="12px",oe.style.letterSpacing="0.12em",oe.style.textTransform="uppercase",oe.style.color="var(--muted)",Y.appendChild(oe);const ae=document.createElement("output");ae.style.fontFamily=z.monoFont,ae.style.fontSize="16px",ae.style.color=z.text,Y.appendChild(ae);const F=document.createElement("input");F.type="range",F.min="0",F.max="100",F.step="5",F.value=String(Math.round(Ot()*100)),F.style.width="100%",F.style.minHeight="40px",F.style.accentColor=z.accent,F.style.cursor="pointer",I.appendChild(F);const he=()=>{const i=Number(F.value);ae.textContent=i===0?"—":`${i}%`};F.addEventListener("input",()=>{so(Number(F.value)/100),he()}),he();const ce=document.createElement("section");ce.style.display="grid",ce.style.gap="8px",p.appendChild(ce);const ue=document.createElement("div");ue.style.fontSize="12px",ue.style.letterSpacing="0.12em",ue.style.textTransform="uppercase",ue.style.color="var(--muted)",ce.appendChild(ue);const ve=document.createElement("div");ve.style.display="grid",ve.style.gridTemplateColumns="repeat(2, minmax(0, 1fr))",ve.style.gap="8px",ce.appendChild(ve);const He=new Map;for(const i of gn){const s=document.createElement("button");s.type="button",s.style.padding="13px 12px",s.style.borderRadius="14px",s.style.border=k.border.subtle,s.style.background=z.panelMuted,s.style.color=z.text,s.style.fontFamily=z.titleFont,s.style.fontSize="16px",s.style.fontWeight="800",s.style.cursor="pointer",s.style.minHeight="48px",ve.appendChild(s),He.set(i,s),s.addEventListener("click",()=>n.setTheme(i))}const ke=document.createElement("section");ke.style.display="grid",ke.style.gap="8px",p.appendChild(ke);const ye=document.createElement("div");ye.style.fontSize="12px",ye.style.letterSpacing="0.12em",ye.style.textTransform="uppercase",ye.style.color="var(--muted)",ke.appendChild(ye);const xe=document.createElement("div");xe.style.display="grid",xe.style.gridTemplateColumns="repeat(2, minmax(0, 1fr))",xe.style.gap="8px",ke.appendChild(xe);const u=new Map;for(const i of cn){const s=document.createElement("button");s.type="button",s.textContent=un[i],s.style.padding="13px 12px",s.style.borderRadius="14px",s.style.border=k.border.subtle,s.style.background=z.panelMuted,s.style.color=z.text,s.style.fontFamily=z.titleFont,s.style.fontSize="16px",s.style.fontWeight="800",s.style.cursor="pointer",s.style.minHeight="48px",xe.appendChild(s),u.set(i,s),s.addEventListener("click",()=>{n.setLanguage(i)})}const g=document.createElement("section");g.style.display="none",g.style.gap="8px",p.appendChild(g);const P=document.createElement("div");P.style.fontSize="12px",P.style.letterSpacing="0.12em",P.style.textTransform="uppercase",P.style.color="var(--muted)",g.appendChild(P);const G=document.createElement("div");G.style.fontSize="14px",G.style.lineHeight="1.4",g.appendChild(G);const V=Te("","danger");V.addEventListener("click",()=>n.reclaimHostControl()),g.appendChild(V);const q=document.createElement("section");q.style.display="grid",q.style.gap="8px",p.appendChild(q);const O=document.createElement("div");O.style.display="flex",O.style.alignItems="center",O.style.justifyContent="space-between",O.style.gap="12px",q.appendChild(O);const $=document.createElement("div");$.textContent="Spieler",$.style.fontSize="12px",$.style.letterSpacing="0.12em",$.style.textTransform="uppercase",$.style.color="var(--muted)",O.appendChild($);const X=document.createElement("div");X.style.fontSize="12px",X.style.color="var(--muted)",O.appendChild(X);const ee=document.createElement("div");ee.style.display="grid",ee.style.gap="8px",q.appendChild(ee);const re=document.createElement("div");re.style.fontSize="12px",re.style.color="var(--muted)",re.style.lineHeight="1.4",q.appendChild(re);function ge(i){p.style.display=o?"grid":"none",Tt(h,{active:o,label:i});const s=document.documentElement.getAttribute(Ne)==="on";h.style.display=s?"none":"grid"}function se(){var i;return((i=r.room)==null?void 0:i.language)??r.preferredLanguage}function K(i){var ie;const s=((ie=r.room)==null?void 0:ie.hostControl.holderName)??null;g.style.display=s?"grid":"none",s&&(P.textContent=i.hostControlDelegatedTitle,G.textContent=i.hostControlDelegatedBody(s),V.textContent=i.hostControlReclaim)}function N(){var we;const i=te(se()),s=r.room,ie=(s==null?void 0:s.selectedGameId)??null,fe=ie?((we=s==null?void 0:s.availableGames.find(be=>be.id===ie))==null?void 0:we.displayName)??i.noGame:i.noGame,D=((s==null?void 0:s.players)??[]).filter(be=>be.connected).length,j=(s==null?void 0:s.players.length)??0,de=At(s)??"lobby";T.textContent=`${i.roomCode}
${(s==null?void 0:s.code)??"----"}`,S.alt=i.scanQr;const pe=(s==null?void 0:s.joinUrl)??null;pe!==E&&(E=pe,S.style.display="none",S.removeAttribute("src"),pe&&st.toDataURL(pe,{width:264,margin:4,errorCorrectionLevel:"M",color:{dark:"#000000",light:"#ffffff"}}).then(be=>{t||E!==pe||(S.src=be,S.style.display="block")}).catch(()=>{!t&&E===pe&&(E=null)})),v.style.whiteSpace="pre-line",v.style.fontSize="20px",A.textContent=`${i.backToMenu} (G)`,A.disabled=!s,v.style.opacity=s?"1":"0.65",C.textContent=s?`${fe}
${D}/${j} ${i.players.toLowerCase()} | ${i.lifecycle(de)}`:r.connected?`${i.connected}
${i.waitingForRoom}`:`${i.offline}
${i.connectionMissing}`}function Ae(){const i=te(se()),s=r.room,ie=(s==null?void 0:s.players)??[],fe=ie.filter(j=>j.connected).length,D=Mt(s);if(X.textContent=`${fe}/${ie.length}`,ee.replaceChildren(),re.textContent=D?i.moderationAllowed:i.moderationLocked,ie.length===0){const j=document.createElement("div");j.textContent=s?i.noPlayersConnected:i.roomListPending,j.style.padding="12px",j.style.borderRadius=k.radius.control,j.style.background=z.panelMuted,j.style.border=k.border.subtle,j.style.color=z.muted,j.style.fontSize="13px",j.style.lineHeight="1.4",ee.appendChild(j);return}for(const j of ie){const de=document.createElement("div");de.style.display="grid",de.style.gridTemplateColumns="minmax(0, 1fr) auto",de.style.gap="10px",de.style.alignItems="center",de.style.padding="10px 12px",de.style.borderRadius=k.radius.control,de.style.background=z.panelMuted,de.style.border=k.border.subtle;const pe=document.createElement("div");pe.style.display="grid",pe.style.gap="4px",de.appendChild(pe);const we=document.createElement("div");we.textContent=j.name,we.style.fontSize="16px",we.style.fontWeight="700",we.style.lineHeight="1.2",pe.appendChild(we);const be=document.createElement("div");be.textContent=`${j.connected?"online":j.presence} | ${j.isReady?i.ready:i.notReady}`,be.style.fontSize="12px",be.style.color=z.muted,pe.appendChild(be);const Z=document.createElement("button");Z.type="button",Z.textContent=i.kick,Z.title=i.kickPlayer(j.name),Z.style.padding="10px 12px",Z.style.borderRadius="12px",Z.style.border=k.border.subtle,Z.style.background=Lt.color.dangerSoft,Z.style.color=z.danger,Z.style.fontFamily=z.bodyFont,Z.style.fontSize="13px",Z.style.fontWeight="700",Z.style.cursor=D?"pointer":"not-allowed",Z.style.minWidth="96px",Z.style.minHeight="40px",Z.disabled=!D,Z.style.opacity=D?"1":"0.52",de.appendChild(Z),Z.addEventListener("click",()=>{D&&n.kickPlayer(j.id)}),ee.appendChild(de)}}function le(){var ie;const i=te(se());ge(i.hostControlsTitle),c.textContent=i.hostControlsTitle,b.textContent=i.hostControlsSubtitle,f.textContent=i.close,_.textContent=i.fpsLabel,ye.textContent=i.languageLabel,ue.textContent=i.themeLabel,Q.textContent=i.musicVolumeLabel,x.setAttribute("aria-label",i.musicVolumeLabel),oe.textContent=i.soundEffectsVolumeLabel,F.setAttribute("aria-label",i.soundEffectsVolumeLabel);for(const[fe,D]of He){const j=(((ie=r.room)==null?void 0:ie.theme)??"light")===fe;D.textContent=fe==="dark"?i.themeDark:i.themeLight,D.style.background=j?z.accent:z.panelMuted,D.style.borderColor=j?z.accentStrong:z.line,D.style.color=j?z.onAccent:z.text}$.textContent=i.players,K(i),N(),Ae();for(const[fe,D]of H){const j=fe===a;D.style.background=j?z.accent:z.panelMuted,D.style.borderColor=j?z.accentStrong:z.line,D.style.boxShadow=j?k.focusRing:"none",D.style.color=j?z.onAccent:z.text}const s=se();for(const[fe,D]of u){const j=fe===s;D.style.background=j?z.accent:z.panelMuted,D.style.borderColor=j?z.accentStrong:z.line,D.style.boxShadow=j?k.focusRing:"none",D.style.color=j?z.onAccent:z.text}}h.addEventListener("click",()=>{o=!o,Fe(je,o),le()});const Le=()=>{o=!o,Fe(je,o),le()};window.addEventListener(Xe,Le),f.addEventListener("click",()=>{o=!1,Fe(je,o),le()}),document.body.appendChild(l),lt(e,a);const Me=n.subscribe(i=>{r=i,!t&&le()});return le(),()=>{t=!0,Me(),window.removeEventListener(Xe,Le),l.remove()}}function jo(){return window.location.origin}function $o(e=null){lo();const n=jo(),t=new xo(n,e),o=Zt(),a=Ao(o),r=new Se.Game({type:Se.CANVAS,parent:"app",width:1280,height:720,backgroundColor:z.background,fps:a,scale:{mode:Se.Scale.RESIZE,autoCenter:Se.Scale.CENTER_BOTH,autoRound:!0},scene:[fn,...pn]});return lt(r,o),r.registry.set("hostClient",t),r.registry.set(mn,Lt),t.subscribe(()=>{t.consumeThemeChange()&&(r.scene.getScenes(!0).forEach(l=>l.scene.restart()),r.canvas.style.background=z.background)}),yo(r,t),Yn(t),Co(t),Cn(r,t),Mo(r,t),zo(t),no(t),oo(),ao(t),fo(t),t.connect(),r}var St;const Go=((St=new URLSearchParams(window.location.search).get("room"))==null?void 0:St.trim().toUpperCase())||null;$o(Go);
