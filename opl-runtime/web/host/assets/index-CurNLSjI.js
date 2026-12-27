var Ut=Object.defineProperty;var Jt=(e,n,t)=>n in e?Ut(e,n,{enumerable:!0,configurable:!0,writable:!0,value:t}):e[n]=t;var H=(e,n,t)=>Jt(e,typeof n!="symbol"?n+"":n,t);import{P as oe}from"./phaser-DDdw4c5O.js";import{P as Qt,c as ft,n as yt,e as Zt,i as Yt,r as Xt,a as en,b as tn,S as nn,s as on,d as an,l as rn,f as ln,H as sn}from"./game-external-BrDXH6Dm.js";import{r as Re,e as Se,l as ze,n as at,a as dn,t as Ce,b as rt,h as E,c as cn,p as bt,B as un}from"./host-scenes-CYODvYJt.js";import{Q as Xe}from"./qrcode-CBrEXLyF.js";import{l as pn}from"./socket-io-8ErS_U3B.js";import"./vendor-EBFWUnNj.js";(function(){const n=document.createElement("link").relList;if(n&&n.supports&&n.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))o(a);new MutationObserver(a=>{for(const r of a)if(r.type==="childList")for(const l of r.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&o(l)}).observe(document,{childList:!0,subtree:!0});function t(a){const r={};return a.integrity&&(r.integrity=a.integrity),a.referrerPolicy&&(r.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?r.credentials="include":a.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function o(a){if(a.ep)return;a.ep=!0;const r=t(a);fetch(a.href,r)}})();const Ne="hostPerfTelemetry";function Oe(e){return e.registry.get(Ne)??new Map}class mn{constructor(n,t,o=t){H(this,"tracker");this.game=n,this.sceneKey=t,this.tracker=new Qt({sourceKind:"host",ownerKey:t,sourceId:o,publishEveryMs:120,onPublish:a=>{const r=ft(a);if(!r)return;const l=new Map(Oe(this.game));l.set(this.sceneKey,r),this.game.registry.set(Ne,l)}})}sample(n){return this.tracker.sample(n)}clear(){this.tracker.clear();const n=new Map(Oe(this.game));n.delete(this.sceneKey),this.game.registry.set(Ne,n)}}function hn(e){return Array.from(Oe(e).values())}const gn=["click","dblclick","contextmenu","mousedown","mousemove","mouseup","pointerdown","pointermove","pointerup","pointercancel","touchstart","touchmove","touchend","touchcancel","wheel"],w={zIndex:{join:String(ze.join),debug:String(ze.debug),dock:String(ze.dock),controls:String(ze.controls)},offset:{edge:"18px",dockBottom:"16px"},surface:{glass:"var(--scrim-surface)",glassStrong:"var(--surface)",glassDeep:"var(--scrim-surface-soft)"},border:{subtle:"1px solid var(--line)"},shadow:{dock:Se.dock,dockActive:Se.dockActive,panel:Se.panel,card:Se.card},radius:{panel:`${Re.lg}px`,section:`${Re.md}px`,control:`${Re.sm}px`,pill:`${Re.pill}px`},focusRing:"0 0 0 3px var(--accent-strong)"};function _(e,n){Object.assign(e.style,n)}function ye(e){const n=t=>{t.stopPropagation()};for(const t of gn)e.addEventListener(t,n)}function Le(e="dark"){const n=document.createElement("div");return ye(n),_(n,{display:"grid",gap:"12px",padding:"16px",background:e==="paper"?w.surface.glassStrong:w.surface.glass,border:w.border.subtle,borderRadius:w.radius.panel,boxShadow:w.shadow.panel,color:"var(--ink)",fontFamily:"var(--font-body)",backdropFilter:e==="paper"?"none":"blur(10px)"}),n}function De(e="dark"){const n=document.createElement("div");return _(n,{borderRadius:w.radius.section,border:w.border.subtle,background:e==="paper"?"var(--surface-muted)":w.surface.glassDeep}),n}function de(e,n="neutral"){const t=document.createElement("button");t.type="button",t.textContent=e;const o=n==="danger"?{border:"1px solid color-mix(in srgb, var(--danger) 40%, transparent)",background:"var(--danger-soft)",color:"var(--danger)"}:n==="accent"?{border:"1px solid var(--accent)",background:"var(--accent)",color:"var(--on-accent)"}:{border:w.border.subtle,background:"var(--surface)",color:"var(--ink)"};return _(t,{...o,padding:"8px 14px",borderRadius:w.radius.pill,fontFamily:"var(--font-body)",fontSize:"13px",fontWeight:"600",cursor:"pointer",touchAction:"manipulation",transition:"background 140ms ease, border-color 140ms ease, color 140ms ease"}),t}function vt(e,n){const t=document.createElement("button");t.type="button",_(t,{position:"relative",overflow:"hidden",isolation:"isolate",border:w.border.subtle,borderRadius:w.radius.pill,width:"52px",height:"52px",padding:"0",background:"var(--surface)",color:"var(--ink)",fontFamily:"var(--font-body)",cursor:"pointer",boxShadow:w.shadow.dock,display:"grid",placeItems:"center",touchAction:"manipulation",transition:"transform 160ms ease, border-color 160ms ease, box-shadow 160ms ease, background 160ms ease, color 160ms ease, opacity 160ms ease",outline:"none"}),t.dataset.borderColor="var(--line)",t.dataset.boxShadow=w.shadow.dock,t.dataset.iconTransform="rotate(0deg)",t.setAttribute("aria-label",e),t.setAttribute("aria-expanded","false"),t.title=e,t.innerHTML=`
    <span data-host-chrome-icon style="display: grid; place-items: center; transition: transform 180ms ease;">
      ${n}
    </span>
  `;const o=a=>{if(t.disabled)return;const r=t.getAttribute("aria-expanded")==="true";t.style.transform=a?"translateY(-2px) scale(1.03)":"translateY(0) scale(1)",t.style.borderColor=a?"color-mix(in srgb, var(--accent) 55%, transparent)":t.dataset.borderColor??"var(--line)",t.style.boxShadow=a?`${Se.panel}, ${w.focusRing}`:t.dataset.boxShadow??w.shadow.dock;const l=t.querySelector("[data-host-chrome-icon]");l&&(l.style.transform=a?r?"rotate(58deg)":"rotate(18deg)":t.dataset.iconTransform??"rotate(0deg)")};return t.addEventListener("pointerenter",()=>o(!0)),t.addEventListener("pointerleave",()=>o(!1)),t.addEventListener("focus",()=>o(!0)),t.addEventListener("blur",()=>o(!1)),t}function xt(e,n){const t=n.active===!0,o=n.disabled===!0,a=t?"var(--accent-strong)":"var(--line)",r=t?w.shadow.dockActive:w.shadow.dock,l=t?"rotate(45deg)":"rotate(0deg)",c=e.querySelector("[data-host-chrome-icon]");e.dataset.borderColor=a,e.dataset.boxShadow=r,e.dataset.iconTransform=l,e.disabled=o,e.style.background=t?"var(--accent)":"var(--surface)",e.style.borderColor=a,e.style.boxShadow=r,e.style.color=t?"var(--on-accent)":"var(--ink)",e.style.cursor=o?"default":"pointer",e.style.opacity=o?"0.45":"1",e.style.transform="translateY(0) scale(1)",e.setAttribute("aria-expanded",t?"true":"false"),n.label&&(e.title=n.label,e.setAttribute("aria-label",n.label)),c&&(c.style.transform=l)}const kt="open-party-lab.host-debug-overlay";function wt(){return typeof window<"u"&&typeof window.localStorage<"u"}function fn(){return typeof window>"u"?!1:new URLSearchParams(window.location.search).get("debug")==="1"?!0:wt()?window.localStorage.getItem(kt)==="1":!1}function yn(e){wt()&&window.localStorage.setItem(kt,e?"1":"0")}function bn(e){return e.renderer instanceof oe.Renderer.Canvas.CanvasRenderer?"Canvas":e.renderer instanceof oe.Renderer.WebGL.WebGLRenderer?"WebGL":"Unbekannt"}function lt(e,n,t){const o=hn(e),a=(t?o.find(l=>l.ownerKey===t):null)??null;return a!=null&&a.tags.mapId?a:o.filter(l=>l.tags.gameId===n).sort((l,c)=>c.updatedAtMs-l.updatedAtMs)[0]??a??null}function vn(e,n){let t=fn(),o=!1,a=0,r=!1,l=!1,c=0,m=0,d="Bereit",v=[],u=0;const p=[],k=document.createElement("aside");ye(k),_(k,{position:"fixed",left:w.offset.edge,bottom:w.offset.edge,zIndex:w.zIndex.debug,maxWidth:"min(340px, calc(100vw - 24px))",pointerEvents:"none",display:t?"block":"none"});const y=Le("dark");y.style.gap="8px",y.style.padding="12px 14px",y.style.boxShadow=w.shadow.card,y.style.color="var(--ink)",y.style.fontFamily="var(--font-mono)",y.style.pointerEvents="auto",k.appendChild(y);const x=document.createElement("strong");x.textContent="Debug",x.style.fontSize="13px",x.style.letterSpacing="0.08em",y.appendChild(x);const b=document.createElement("div");b.style.display="flex",b.style.gap="8px",b.style.flexWrap="wrap",y.appendChild(b);const L=document.createElement("button");L.type="button",L.style.padding="6px 10px",L.style.borderRadius="10px",L.style.border=w.border.subtle,L.style.background="var(--danger-soft)",L.style.color="var(--danger)",L.style.font="inherit",L.style.cursor="pointer",b.appendChild(L);const s=document.createElement("button");s.type="button",s.style.padding="6px 10px",s.style.borderRadius="10px",s.style.border=w.border.subtle,s.style.background="var(--accent-soft)",s.style.color="var(--accent-strong)",s.style.font="inherit",s.style.cursor="pointer",b.appendChild(s);const h=document.createElement("div");h.style.fontSize="11px",h.style.lineHeight="1.35",h.style.color="var(--accent-strong)",y.appendChild(h);const f=document.createElement("pre");f.style.margin="0",f.style.whiteSpace="pre-wrap",f.style.fontSize="16px",f.style.fontWeight="700",f.style.lineHeight="1.45",f.style.color="var(--ink-soft)",y.appendChild(f),document.body.appendChild(k);function C(S){for(;p.length>0&&S-p[0]>1e3;)p.shift();if(p.length<2)return p.length===1&&S-p[0]<=250?u:0;const z=p[0]??S,$=p[p.length-1]??S,D=Math.max(1,$-z);return(p.length-1)*1e3/D}function T(){const S=performance.now();p.push(S),u=C(S)}e.events.on(oe.Core.Events.POST_STEP,T);function A(){k.style.display=t?"block":"none"}function j(){return t||r||l}function G(){if(L.textContent=r?"Stop":"Record",L.disabled=l,s.textContent=l?"Speichern...":"Log sichern",s.disabled=l||v.length===0,L.style.opacity=l?"0.55":"1",s.style.opacity=s.disabled?"0.55":"1",r){const S=Math.max(0,performance.now()-c);h.textContent=`Aufnahme laeuft | ${v.length} Samples | ${(S/1e3).toFixed(1)} s`;return}h.textContent=d}async function N(){var F,ee,te,X;if(l||v.length===0)return;l=!0,d="Speichere Log...",G();const S=n.getState(),z=e.scene.getScenes(!0)[0],$=lt(e,((F=S.room)==null?void 0:F.selectedGameId)??null,(z==null?void 0:z.scene.key)??null),D=Date.now(),U={capturedAt:new Date(D).toISOString(),capturedAtMs:D,sourceKind:"host",source:"host-debug-overlay",roomCode:((ee=S.room)==null?void 0:ee.code)??null,gameId:((te=S.room)==null?void 0:te.selectedGameId)??null,sceneKey:($==null?void 0:$.ownerKey)??(z==null?void 0:z.scene.key)??null,mapId:typeof($==null?void 0:$.tags.mapId)=="string"?$.tags.mapId:null,renderer:bn(e),userAgent:navigator.userAgent,meta:{currentSceneKey:(z==null?void 0:z.scene.key)??null,viewportWidth:window.innerWidth,viewportHeight:window.innerHeight,devicePixelRatio:window.devicePixelRatio},sampleCount:v.length,durationMs:v.length>0?((X=v[v.length-1])==null?void 0:X.elapsedMs)??0:0,samples:v},J=await n.savePerfLog(U);l=!1,J.ok?(d=`Gespeichert: ${J.file??"Temp/perf-logs"}`,v=[],r=!1,c=0,m=0):d=`Fehler: ${J.error??"Log konnte nicht gespeichert werden."}`,G(),R()}function R(){var J,F,ee;if(!j()||(u=C(performance.now()),f.textContent=`FPS ${u.toFixed(1)}`,!r))return;const S=n.getState(),z=e.scene.getScenes(!0)[0],$=S.game,D=lt(e,((J=S.room)==null?void 0:J.selectedGameId)??null,(z==null?void 0:z.scene.key)??null),U=performance.now();U-m>=200&&(v.push({capturedAtMs:Date.now(),elapsedMs:U-c,fps:u,frameTimeMs:e.loop.delta,phase:($==null?void 0:$.phase)??null,perfMetrics:ft(D),info:{sceneKey:(z==null?void 0:z.scene.key)??null,roomCode:((F=S.room)==null?void 0:F.code)??null,gameId:((ee=S.room)==null?void 0:ee.selectedGameId)??null}}),m=U,G())}function q(){if(o)return;const S=performance.now();j()&&S-a>=200&&(R(),a=S),window.requestAnimationFrame(q)}function V(S){if(S.repeat||S.key.toLowerCase()!=="d")return;const z=S.target,$=z==null?void 0:z.tagName;$==="INPUT"||$==="TEXTAREA"||$==="SELECT"||(z==null?void 0:z.isContentEditable)===!0||(t=!t,yn(t),A(),R())}return L.addEventListener("click",()=>{if(!l){if(r){r=!1,d=`${v.length} Samples bereit.`,G();return}v=[],r=!0,c=performance.now(),m=0,d="Aufnahme gestartet.",G(),R()}}),s.addEventListener("click",()=>{N()}),window.addEventListener("keydown",V),A(),G(),j()&&R(),window.requestAnimationFrame(q),()=>{o=!0,e.events.off(oe.Core.Events.POST_STEP,T),window.removeEventListener("keydown",V),k.remove()}}const xn=5*6e4;function St(e){var n;return((n=e==null?void 0:e.currentRound)==null?void 0:n.phase)??(e==null?void 0:e.lifecycle)??null}function Ge(e){return!!(e!=null&&e.currentRound&&e.currentRound.phase!=="finished")}function Ct(e){return!Ge(e)}const kn={es:{showRules:"Ver reglas",shuffleTeams:"Mezclar equipos",reconnectingToRoom:"Se perdió la conexión. Reconectando con la sala…",connectionFailed:"No se pudo conectar con el servidor",tryAgainOffline:"Sin conexión. Vuelve a intentarlo.",tryAgainTimeout:"Sin respuesta. Vuelve a intentarlo.",shellKicker:"Elige un juego",shellTitle:"¿A qué jugamos?",shellSetupKicker:"Ajustes",shellStartRound:"Iniciar ronda",shellRoundRunning:"Ronda en curso",shellBackToCatalog:"Volver a los juegos",shellRosterEmpty:"Aún no hay nadie. Escanea el código para unirte.",roomExpiryTitle:"La sala cerrará pronto",roomExpiryExtend:"Ampliar 1 hora",roomExpiryExtending:"Ampliando…",roomExpiryExtended:"Se amplió la sala una hora.",roundPausedTitle:"Ronda en pausa",roundPausedByScreen:"El menú del anfitrión está abierto.",roundPausedHint:"La ronda se reanuda al cerrar el menú.",hostControlRequestTitle:"¿Ceder el control?",hostControlRequestHint:"La selección de juegos, el inicio de rondas y la gestión de jugadores pasan al celular.",hostControlAllow:"Permitir",hostControlDeny:"Rechazar",hostControlDelegatedTitle:"Control desde el celular",hostControlReclaim:"Recuperar el control",languageLabel:"Idioma",themeLabel:"Tema",themeLight:"Claro",themeDark:"Oscuro",phoneController:"Control desde el celular",showPhoneController:"Mostrar el control para celular",hide:"Ocultar",fullscreen:"Pantalla completa",exitFullscreen:"Salir de pantalla completa",fpsLabel:"FPS",musicVolumeLabel:"Música",soundEffectsVolumeLabel:"Efectos de sonido",hostControlsTitle:"Controles del anfitrión",hostControlsSubtitle:"Audio, video, idioma, jugadores",close:"Cerrar",noGame:"Sin juego",connected:"Conectado",waitingForRoom:"Esperando una sala",offline:"Sin conexión",connectionMissing:"Sin conexión",players:"Jugadores",selected:"Seleccionado",lobby:"Sala de espera",connectedShort:"conectado",noPlayersJoined:"Aún no se ha unido nadie.",noPlayersConnected:"Aún no hay jugadores conectados.",roomListPending:"La lista aparecerá cuando haya una sala.",moderationAllowed:"Puedes retirar jugadores antes o entre rondas.",moderationLocked:"No se puede retirar a un jugador durante una ronda.",ready:"listo",waiting:"en espera",reconnecting:"reconectando",notReady:"no está listo",kick:"Retirar",roomCode:"CÓDIGO DE SALA",join:"Unirse",lobbyTitle:"Sala de espera",lobbyPlayersTitle:"Jugadores en la sala",quickStartTitle:"Inicio rápido",gameSelectionFallback:"Selección de juegos",gameSelectRoundActiveSubtitle:"La lista de juegos está abierta. Puedes elegir e iniciar otro juego al terminar la ronda.",gameSelectAutoReadySubtitle:"Elige un juego con el mouse o una tecla numérica. La ronda empieza cuando todos estén listos.",gameSelectClassicSubtitle:"Elige un juego con el mouse o una tecla numérica. Pulsa la barra espaciadora para iniciar la ronda.",playerStatusTitle:"Estado de los jugadores",noActiveGameTitle:"No hay un juego activo",noActiveGameSelectLine:"Elige una tarjeta de juego.",noActiveGameRoundActiveLine:"Cuando termine la ronda, podrás elegir otro juego aquí.",noActiveGameStartLine:"Según el juego, la ronda empieza cuando todos estén listos o al pulsar la barra espaciadora.",activeRoundLockedLine:"Podrás elegir otro juego cuando termine la ronda.",setupChoicePendingLine:"Todos deben hacer su selección primero.",autoReadyLine:"Todos deben indicar en su celular que están listos.",spaceStartLine:"Pulsa la barra espaciadora para empezar cuando haya suficientes jugadores.",setupControlsLine:"Puedes configurar las opciones de este juego aquí.",afterRoundSwitchLine:"Al terminar la ronda, podrás cambiar de juego.",autoStartsWhenReadyLine:"La ronda empieza automáticamente cuando todos estén listos.",readyVisibleLine:"Aquí puedes ver quién está listo y el estado de la ronda.",setupFollowsTitle:"Siguiente paso: ajustes",readyToStartTitle:"Todo listo para empezar",backToMenu:"Volver al menú",backToMenuShort:"Menú",gameLobbySubtitle:"Configuren la ronda y empiecen juntos.",gameLobbySetupTitle:"Ajustes de la ronda",characterSelecting:"Eligiendo personaje",errorLabel:"Error",roomPrefix:"Sala",hostCreatingRoom:"Creando sala…",hostConnecting:"Conectando con el servidor…",scanQr:"Escanea el código QR o abre el enlace en tu celular",hostPageHint:"Abre el enlace del control o escanea el código QR con el celular.",serverOnline:"Servidor conectado",serverOffline:"Servidor desconectado",readyNextTitle:"Listos para la siguiente ronda",shellNeedsPlayers:e=>`Faltan ${e} jugadores.`,shellReadyCount:(e,n)=>`${e} de ${n} listos`,roomExpiryBody:e=>`La sala cerrará en unos ${e} minutos.`,roomExpiryCountdown:e=>`La sala cerrará en ${e}.`,roundPausedByPlayer:e=>`${e} abrió el menú del anfitrión.`,hostControlRequestBody:e=>`${e} quiere tomar el control.`,hostControlDelegatedBody:e=>`${e} tiene el control.`,playerRange:(e,n)=>`${e}–${n} jugadores`,kickPlayer:e=>`Retirar a ${e}`,playersConnected:(e,n)=>`Jugadores conectados: ${e}/${n}`,morePlayers:e=>`+${e} jugadores`,quickStartLines:["Elige un juego con el mouse o una tecla numérica.","La ronda empieza automáticamente o con la barra espaciadora."],lifecycle:e=>({lobby:"Sala de espera",game_selected:"Juego seleccionado",round_intro:"Introducción",countdown:"Cuenta regresiva",playing:"En juego",locked:"Cerrada",result:"Resultado",scoreboard:"Clasificación",finished:"Terminada"})[e]??e},fr:{showRules:"Voir les règles",shuffleTeams:"Mélanger les équipes",reconnectingToRoom:"Connexion perdue. Reconnexion à la salle…",connectionFailed:"Impossible de se connecter au serveur",tryAgainOffline:"Pas de connexion. Réessayez.",tryAgainTimeout:"Pas de réponse. Réessayez.",shellKicker:"Choisissez un jeu",shellTitle:"À quoi joue-t-on ?",shellSetupKicker:"Paramètres",shellStartRound:"Lancer la manche",shellRoundRunning:"Manche en cours",shellBackToCatalog:"Retour aux jeux",shellRosterEmpty:"Il n’y a encore personne. Scannez le code pour rejoindre la salle.",roomExpiryTitle:"La salle va bientôt fermer",roomExpiryExtend:"Prolonger d’une heure",roomExpiryExtending:"Prolongation…",roomExpiryExtended:"La salle a été prolongée d’une heure.",roundPausedTitle:"Manche en pause",roundPausedByScreen:"Le menu de l’hôte est ouvert.",roundPausedHint:"La manche reprendra à la fermeture du menu.",hostControlRequestTitle:"Passer les commandes ?",hostControlRequestHint:"Le choix du jeu, le lancement des manches et la gestion des joueurs passent sur le téléphone.",hostControlAllow:"Autoriser",hostControlDeny:"Refuser",hostControlDelegatedTitle:"Le téléphone a les commandes",hostControlReclaim:"Reprendre les commandes",languageLabel:"Langue",themeLabel:"Thème",themeLight:"Clair",themeDark:"Sombre",phoneController:"Manette sur téléphone",showPhoneController:"Afficher la manette sur téléphone",hide:"Masquer",fullscreen:"Plein écran",exitFullscreen:"Quitter le plein écran",fpsLabel:"IPS",musicVolumeLabel:"Musique",soundEffectsVolumeLabel:"Effets sonores",hostControlsTitle:"Commandes de l’hôte",hostControlsSubtitle:"Son, image, langue, joueurs",close:"Fermer",noGame:"Aucun jeu",connected:"Connecté",waitingForRoom:"En attente d’une salle",offline:"Hors ligne",connectionMissing:"Connexion indisponible",players:"Joueurs",selected:"Sélectionné",lobby:"Salle d’attente",connectedShort:"connecté",noPlayersJoined:"Personne n’a encore rejoint la salle.",noPlayersConnected:"Aucun joueur connecté pour l’instant.",roomListPending:"La liste apparaît dès qu’une salle est ouverte.",moderationAllowed:"Les joueurs peuvent être retirés avant ou entre les manches.",moderationLocked:"Impossible de retirer un joueur pendant une manche.",ready:"prêt",waiting:"en attente",reconnecting:"reconnexion",notReady:"pas prêt",kick:"Retirer",roomCode:"CODE DE LA SALLE",join:"Rejoindre",lobbyTitle:"Salle d’attente",lobbyPlayersTitle:"Joueurs dans la salle",quickStartTitle:"Démarrage rapide",gameSelectionFallback:"Choix du jeu",gameSelectRoundActiveSubtitle:"Le catalogue est ouvert. Attendez la fin de la manche pour choisir et lancer un autre jeu.",gameSelectAutoReadySubtitle:"Choisissez un jeu à la souris ou avec une touche numérique. La manche commence quand tout le monde est prêt.",gameSelectClassicSubtitle:"Choisissez un jeu à la souris ou avec une touche numérique. Appuyez sur Espace pour lancer la manche.",playerStatusTitle:"État des joueurs",noActiveGameTitle:"Aucun jeu en cours",noActiveGameSelectLine:"Choisissez une carte de jeu.",noActiveGameRoundActiveLine:"Vous pourrez choisir un autre jeu ici à la fin de la manche.",noActiveGameStartLine:"Selon le jeu, la manche commence quand tout le monde est prêt ou à l’appui sur Espace.",activeRoundLockedLine:"Vous pourrez choisir un autre jeu à la fin de la manche.",setupChoicePendingLine:"Chaque joueur doit d’abord faire son choix.",autoReadyLine:"Chaque joueur doit se déclarer prêt sur son téléphone.",spaceStartLine:"Appuyez sur Espace pour commencer dès qu’il y a assez de joueurs.",setupControlsLine:"Vous pouvez régler les options du jeu ici.",afterRoundSwitchLine:"Vous pourrez changer de jeu à la fin de la manche.",autoStartsWhenReadyLine:"La manche démarre automatiquement quand tout le monde est prêt.",readyVisibleLine:"Vous pouvez voir ici qui est prêt et où en est la manche.",setupFollowsTitle:"Étape suivante : réglages",readyToStartTitle:"Tout est prêt pour démarrer",backToMenu:"Retour au menu",backToMenuShort:"Menu",gameLobbySubtitle:"Réglez la manche et démarrez ensemble.",gameLobbySetupTitle:"Réglages de la manche",characterSelecting:"Choisit un personnage",errorLabel:"Erreur",roomPrefix:"Salle",hostCreatingRoom:"Création de la salle…",hostConnecting:"Connexion au serveur…",scanQr:"Scannez le code QR ou ouvrez le lien sur votre téléphone",hostPageHint:"Ouvrez le lien de la manette ou scannez le code QR avec votre téléphone.",serverOnline:"Serveur en ligne",serverOffline:"Serveur hors ligne",readyNextTitle:"Prêts pour la prochaine manche",shellNeedsPlayers:e=>`Joueurs manquants : ${e}.`,shellReadyCount:(e,n)=>`${e} prêts sur ${n}`,roomExpiryBody:e=>`La salle fermera dans environ ${e} minutes.`,roomExpiryCountdown:e=>`La salle fermera dans ${e}.`,roundPausedByPlayer:e=>`${e} a ouvert le menu de l’hôte.`,hostControlRequestBody:e=>`${e} souhaite prendre les commandes.`,hostControlDelegatedBody:e=>`${e} a les commandes.`,playerRange:(e,n)=>`${e} à ${n} joueurs`,kickPlayer:e=>`Retirer ${e}`,playersConnected:(e,n)=>`Joueurs connectés : ${e}/${n}`,morePlayers:e=>`+${e} joueurs`,quickStartLines:["Choisissez un jeu à la souris ou avec une touche numérique.","La manche commence automatiquement ou avec Espace."],lifecycle:e=>({lobby:"Salle d’attente",game_selected:"Jeu choisi",round_intro:"Présentation",countdown:"Compte à rebours",playing:"En jeu",locked:"Verrouillée",result:"Résultat",scoreboard:"Classement",finished:"Terminée"})[e]??e},"pt-BR":{showRules:"Ver regras",shuffleTeams:"Embaralhar equipes",reconnectingToRoom:"Conexão perdida. Reconectando à sala…",connectionFailed:"Não foi possível conectar ao servidor",tryAgainOffline:"Sem conexão. Tente novamente.",tryAgainTimeout:"Sem resposta. Tente novamente.",shellKicker:"Escolha um jogo",shellTitle:"O que vamos jogar?",shellSetupKicker:"Configurações",shellStartRound:"Iniciar rodada",shellRoundRunning:"Rodada em andamento",shellBackToCatalog:"Voltar aos jogos",shellRosterEmpty:"Ainda não há ninguém. Escaneie o código para entrar.",roomExpiryTitle:"A sala vai fechar em breve",roomExpiryExtend:"Prorrogar por 1 hora",roomExpiryExtending:"Prorrogando…",roomExpiryExtended:"A sala foi prorrogada por uma hora.",roundPausedTitle:"Rodada pausada",roundPausedByScreen:"O menu do anfitrião está aberto.",roundPausedHint:"A rodada continua quando o menu for fechado.",hostControlRequestTitle:"Transferir o controle?",hostControlRequestHint:"A seleção de jogos, o início das rodadas e a lista de jogadores passam para o celular.",hostControlAllow:"Permitir",hostControlDeny:"Recusar",hostControlDelegatedTitle:"Controle pelo celular",hostControlReclaim:"Retomar o controle",languageLabel:"Idioma",themeLabel:"Tema",themeLight:"Claro",themeDark:"Escuro",phoneController:"Controle pelo celular",showPhoneController:"Mostrar controle pelo celular",hide:"Ocultar",fullscreen:"Tela cheia",exitFullscreen:"Sair da tela cheia",fpsLabel:"FPS",musicVolumeLabel:"Música",soundEffectsVolumeLabel:"Efeitos sonoros",hostControlsTitle:"Controles do anfitrião",hostControlsSubtitle:"Áudio, vídeo, idioma, jogadores",close:"Fechar",noGame:"Nenhum jogo",connected:"Conectado",waitingForRoom:"Aguardando uma sala",offline:"Offline",connectionMissing:"Sem conexão",players:"Jogadores",selected:"Selecionado",lobby:"Sala de espera",connectedShort:"conectado",noPlayersJoined:"Ninguém entrou ainda.",noPlayersConnected:"Ainda não há jogadores conectados.",roomListPending:"A lista aparece assim que uma sala for criada.",moderationAllowed:"Você pode remover jogadores antes ou entre rodadas.",moderationLocked:"Não é possível remover jogadores durante uma rodada.",ready:"pronto",waiting:"aguardando",reconnecting:"reconectando",notReady:"não está pronto",kick:"Remover",roomCode:"CÓDIGO DA SALA",join:"Entrar",lobbyTitle:"Sala de espera",lobbyPlayersTitle:"Jogadores na sala",quickStartTitle:"Início rápido",gameSelectionFallback:"Seleção de jogos",gameSelectRoundActiveSubtitle:"O catálogo está aberto. Aguarde o fim da rodada para escolher e iniciar outro jogo.",gameSelectAutoReadySubtitle:"Escolha um jogo com o mouse ou uma tecla numérica. A rodada começa quando todos estiverem prontos.",gameSelectClassicSubtitle:"Escolha um jogo com o mouse ou uma tecla numérica. Pressione Espaço para iniciar a rodada.",playerStatusTitle:"Status dos jogadores",noActiveGameTitle:"Nenhum jogo em andamento",noActiveGameSelectLine:"Escolha um cartão de jogo.",noActiveGameRoundActiveLine:"Você pode escolher outro jogo aqui quando a rodada terminar.",noActiveGameStartLine:"Dependendo do jogo, a rodada começa quando todos estiverem prontos ou ao pressionar Espaço.",activeRoundLockedLine:"Você poderá escolher outro jogo quando a rodada terminar.",setupChoicePendingLine:"Todos precisam fazer sua escolha primeiro.",autoReadyLine:"Todos precisam confirmar no celular que estão prontos.",spaceStartLine:"Pressione Espaço para começar assim que houver jogadores suficientes.",setupControlsLine:"Você pode ajustar as opções do jogo aqui.",afterRoundSwitchLine:"Você pode trocar de jogo quando a rodada terminar.",autoStartsWhenReadyLine:"A rodada começa automaticamente quando todos estiverem prontos.",readyVisibleLine:"Acompanhe aqui quem está pronto e o status da rodada.",setupFollowsTitle:"Próxima etapa: configurações",readyToStartTitle:"Tudo pronto para começar",backToMenu:"Voltar ao menu",backToMenuShort:"Menu",gameLobbySubtitle:"Configurem a rodada e comecem juntos.",gameLobbySetupTitle:"Configuração da rodada",characterSelecting:"Escolhendo personagem",errorLabel:"Erro",roomPrefix:"Sala",hostCreatingRoom:"Criando sala…",hostConnecting:"Conectando ao servidor…",scanQr:"Escaneie o código QR ou abra o link no celular",hostPageHint:"Abra o link do controle ou escaneie o código QR com o celular.",serverOnline:"Servidor online",serverOffline:"Servidor offline",readyNextTitle:"Prontos para a próxima rodada",shellNeedsPlayers:e=>`Faltam ${e} jogadores.`,shellReadyCount:(e,n)=>`${e} de ${n} prontos`,roomExpiryBody:e=>`A sala fecha em cerca de ${e} minutos.`,roomExpiryCountdown:e=>`A sala fecha em ${e}.`,roundPausedByPlayer:e=>`${e} abriu o menu do anfitrião.`,hostControlRequestBody:e=>`${e} quer assumir o controle.`,hostControlDelegatedBody:e=>`${e} está no controle.`,playerRange:(e,n)=>`${e}–${n} jogadores`,kickPlayer:e=>`Remover ${e}`,playersConnected:(e,n)=>`Jogadores conectados: ${e}/${n}`,morePlayers:e=>`+${e} jogadores`,quickStartLines:["Escolha um jogo com o mouse ou uma tecla numérica.","A rodada começa automaticamente ou com a tecla Espaço."],lifecycle:e=>({lobby:"Sala de espera",game_selected:"Jogo selecionado",round_intro:"Introdução",countdown:"Contagem regressiva",playing:"Em jogo",locked:"Bloqueada",result:"Resultado",scoreboard:"Classificação",finished:"Encerrada"})[e]??e}},Lt="open-party-lab.host-language";function wn(){if(typeof window>"u"||typeof window.localStorage>"u")return"en";const e=window.localStorage.getItem(Lt);return e?yt(e):"en"}function Me(e){typeof window>"u"||typeof window.localStorage>"u"||window.localStorage.setItem(Lt,e)}const Sn={de:{showRules:"Regeln anzeigen",shuffleTeams:"Teams neu mischen",reconnectingToRoom:"Verbindung unterbrochen. Dein Raum wird automatisch wieder verbunden…",connectionFailed:"Verbindung zum Server fehlgeschlagen",tryAgainOffline:"Keine Verbindung. Bitte erneut versuchen.",tryAgainTimeout:"Keine Antwort. Bitte erneut versuchen.",shellKicker:"Spiel waehlen",shellTitle:"Was spielen wir?",shellSetupKicker:"Einstellungen",shellStartRound:"Runde starten",shellRoundRunning:"Runde laeuft",shellBackToCatalog:"Zur Auswahl",shellRosterEmpty:"Noch niemand da. Code scannen zum Beitreten.",shellNeedsPlayers:e=>e===1?"Es fehlt noch 1 Spieler.":`Es fehlen noch ${e} Spieler.`,shellReadyCount:(e,n)=>`${e} von ${n} bereit`,roomExpiryTitle:"Raum laeuft bald ab",roomExpiryBody:e=>`Dieser Raum wird in etwa ${e} Minuten geschlossen.`,roomExpiryExtend:"Um 1 Stunde verlaengern",roomExpiryExtending:"Verlaengere...",roomExpiryExtended:"Raum um eine Stunde verlängert.",roomExpiryCountdown:e=>`Dieser Raum wird in ${e} geschlossen.`,roundPausedTitle:"Runde angehalten",roundPausedByPlayer:e=>`${e} hat das Host-Menue geoeffnet.`,roundPausedByScreen:"Das Host-Menue ist geoeffnet.",roundPausedHint:"Es geht weiter, sobald das Menue geschlossen wird.",hostControlRequestTitle:"Steuerung uebernehmen?",hostControlRequestBody:e=>`${e} moechte den Host steuern.`,hostControlRequestHint:"Spielauswahl, Rundenstart und Spielerverwaltung wandern aufs Handy.",hostControlAllow:"Erlauben",hostControlDeny:"Ablehnen",hostControlDelegatedTitle:"Handy steuert",hostControlDelegatedBody:e=>`${e} steuert den Host.`,hostControlReclaim:"Zurueckholen",languageLabel:"Sprache",themeLabel:"Design",themeLight:"Hell",themeDark:"Dunkel",phoneController:"Handy-Controller",showPhoneController:"Handy-Controller anzeigen",hide:"Verstecken",fullscreen:"Vollbild",exitFullscreen:"Vollbild beenden",fpsLabel:"FPS",musicVolumeLabel:"Musik",soundEffectsVolumeLabel:"Soundeffekte",hostControlsTitle:"Host-Steuerung",hostControlsSubtitle:"Audio, Bild, Sprache, Spieler",close:"Schliessen",noGame:"Kein Spiel",connected:"Verbunden",waitingForRoom:"Warte auf Raum",offline:"Offline",connectionMissing:"Verbindung fehlt",players:"Spieler",playerRange:(e,n)=>`${e}-${n} Spieler`,selected:"Ausgewaehlt",lobby:"Lobby",connectedShort:"verbunden",noPlayersJoined:"Noch keine Spieler beigetreten.",noPlayersConnected:"Noch keine Spieler verbunden.",roomListPending:"Sobald ein Raum da ist, erscheint die Liste hier.",moderationAllowed:"Spieler koennen im Lobby- oder Zwischenrunden-Zustand entfernt werden.",moderationLocked:"Waehrend einer aktiven Runde ist Kicken gesperrt.",ready:"bereit",waiting:"wartet",reconnecting:"verbindet neu",notReady:"nicht bereit",kick:"Kicken",kickPlayer:e=>`Spieler ${e} kicken`,roomCode:"RAUMCODE",join:"Join",lobbyTitle:"Party Lobby",lobbyPlayersTitle:"Spieler in der Lobby",quickStartTitle:"Schnellstart",quickStartLines:["Klick oder Zahlentaste waehlt ein Spiel.","Start danach automatisch oder mit SPACE."],gameSelectionFallback:"Spielauswahl",gameSelectRoundActiveSubtitle:"Die Spieluebersicht ist offen. Solange eine Runde laeuft, bleiben Auswahl und Start gesperrt.",gameSelectAutoReadySubtitle:"Spiel per Maus oder Zahlentaste wechseln. Ready-basierte Runden starten automatisch.",gameSelectClassicSubtitle:"Spiel per Maus oder Zahlentaste wechseln. Standard-Runden starten mit SPACE.",playerStatusTitle:"Spielerstatus",noActiveGameTitle:"Noch kein Spiel aktiv",noActiveGameSelectLine:"Waehle oben eine Spielkarte aus.",noActiveGameRoundActiveLine:"Die aktuelle Runde laeuft noch. Nach dem Ende kannst du hier wieder ein neues Spiel waehlen.",noActiveGameStartLine:"Danach startet die Runde je nach Spiel automatisch ueber Bereitschaft oder klassisch mit SPACE.",playersConnected:(e,n)=>`Spieler verbunden: ${e}/${n}`,activeRoundLockedLine:"Aktive Runde laeuft gerade. Die Auswahl bleibt sichtbar, ist aber bis zum Rundenende gesperrt.",setupChoicePendingLine:"Alle Spieler muessen zuerst ihre Auswahl treffen.",autoReadyLine:"Alle Spieler muessen am Handy bereit sein.",spaceStartLine:"SPACE startet die Runde, sobald genug Spieler verbunden sind.",setupControlsLine:"Dieses Spiel hat Setup-Optionen, die direkt hier gesetzt werden.",afterRoundSwitchLine:"Nach dem Rundenende kannst du hier wieder frei umschalten.",autoStartsWhenReadyLine:"Sobald alle wieder bereit sind, startet die Runde automatisch.",readyVisibleLine:"Bereitschaft und Startstatus bleiben hier sichtbar.",setupFollowsTitle:"Setup folgt",readyToStartTitle:"Startbereit",backToMenu:"Zum Hauptmenue",backToMenuShort:"Menue",gameLobbySubtitle:"Stellt die Runde ein und startet gemeinsam.",gameLobbySetupTitle:"Rundeneinstellungen",characterSelecting:"Charakter waehlt noch",morePlayers:e=>`+${e} weitere Spieler`,errorLabel:"Fehler",roomPrefix:"Raum",hostCreatingRoom:"Raum wird erstellt ...",hostConnecting:"Verbinde Host mit Server ...",scanQr:"QR scannen oder Link am Handy oeffnen",hostPageHint:"Am Handy immer den angezeigten Controller-Link oder QR-Code verwenden.",serverOnline:"Server online",serverOffline:"Server offline",readyNextTitle:"Bereit fuer die naechste Runde",lifecycle:e=>e},en:{showRules:"Szabályok",shuffleTeams:"Csapatok keverése",reconnectingToRoom:"Megszakadt a kapcsolat. Automatikus újracsatlakozás…",connectionFailed:"Nem sikerült csatlakozni a szerverhez",tryAgainOffline:"Nincs kapcsolat. Próbáld újra.",tryAgainTimeout:"Nincs válasz. Próbáld újra.",shellKicker:"Válassz játékot",shellTitle:"Mit játsszunk?",shellSetupKicker:"Beállítások",shellStartRound:"Kör indítása",shellRoundRunning:"A kör fut",shellBackToCatalog:"Vissza a játékokhoz",shellRosterEmpty:"Még nincs itt senki. Olvassátok be a QR-kódot!",shellNeedsPlayers:e=>`Még ${e} játékos kell.`,shellReadyCount:(e,n)=>`${e} / ${n} kész`,roomExpiryTitle:"A szoba hamarosan lejár",roomExpiryBody:e=>`Ez a szoba kb. ${e} perc múlva bezár.`,roomExpiryExtend:"Hosszabbítás +1 órával",roomExpiryExtending:"Hosszabbítás...",roomExpiryExtended:"Szoba meghosszabbítva 1 órával.",roomExpiryCountdown:e=>`A szoba ${e} múlva bezár.`,roundPausedTitle:"Kör szüneteltetve",roundPausedByPlayer:e=>`${e} megnyitotta a host menüt.`,roundPausedByScreen:"A host menü nyitva van.",roundPausedHint:"A játék folytatódik, amint bezárják a menüt.",hostControlRequestTitle:"Átadod az irányítást?",hostControlRequestBody:e=>`${e} szeretné irányítani a TV-t.`,hostControlRequestHint:"A játékválasztás, körindítás és játékoslista átkerül a telefonjára.",hostControlAllow:"Engedélyezés",hostControlDeny:"Elutasítás",hostControlDelegatedTitle:"Telefonos irányítás aktív",hostControlDelegatedBody:e=>`${e} irányítja a TV-t.`,hostControlReclaim:"Visszavétel",languageLabel:"Nyelv",themeLabel:"Téma",themeLight:"Világos",themeDark:"Sötét",phoneController:"Telefonos kontroller",showPhoneController:"Telefonos kontroller mutatása",hide:"Elrejtés",fullscreen:"Teljes képernyő",exitFullscreen:"Kilépés a teljes képernyőből",fpsLabel:"FPS",musicVolumeLabel:"Zene",soundEffectsVolumeLabel:"Hangeffektek",hostControlsTitle:"Host beállítások",hostControlsSubtitle:"Hang, kép, nyelv, játékosok",close:"Bezárás",noGame:"Nincs játék",connected:"Csatlakozva",waitingForRoom:"Várakozás a szobára",offline:"Offline",connectionMissing:"Nincs kapcsolat",players:"Játékosok",playerRange:(e,n)=>`${e}-${n} játékos`,selected:"Kiválasztva",lobby:"Váróterem",connectedShort:"csatlakozva",noPlayersJoined:"Még nem csatlakozott senki.",noPlayersConnected:"Még nincs csatlakozott játékos.",roomListPending:"A játékoslista a szoba létrejötte után jelenik meg.",moderationAllowed:"Játékosok eltávolíthatók a váróteremben vagy körök között.",moderationLocked:"Aktív kör közben nem lehet játékost kirúgni.",ready:"kész",waiting:"várakozik",reconnecting:"újracsatlakozik",notReady:"nincs kész",kick:"Kirúgás",kickPlayer:e=>`${e} eltávolítása`,roomCode:"SZOBAKÓD",join:"Csatlakozás",lobbyTitle:"Buli Váróterem",lobbyPlayersTitle:"Játékosok a szobában",quickStartTitle:"Gyors indítás",quickStartLines:["Kattints vagy nyomj számgombot egy játék kiválasztásához.","Ezután automatikusan vagy SPACE-szel indul a kör."],gameSelectionFallback:"Játékválasztó",gameSelectRoundActiveSubtitle:"A játéklista nyitva van. Kör közben a választás és az indítás zárolva van.",gameSelectAutoReadySubtitle:"Válassz játékot egérrel vagy számgombokkal. A kör automatikusan indul, ha mindenki kész.",gameSelectClassicSubtitle:"Válassz játékot egérrel vagy számgombokkal. Indítás SPACE-szel.",playerStatusTitle:"Játékos állapot",noActiveGameTitle:"Nincs aktív játék",noActiveGameSelectLine:"Válassz egy játékkártyát fent.",noActiveGameRoundActiveLine:"A jelenlegi kör még fut. Amint véget ér, választhatsz új játékot.",noActiveGameStartLine:"Ezután a kör automatikusan vagy SPACE gombbal indul.",playersConnected:(e,n)=>`Csatlakozva: ${e}/${n}`,activeRoundLockedLine:"Aktív kör fut. A választó látható marad, de a kör végéig zárolt.",setupChoicePendingLine:"Minden játékosnak választania kell először.",autoReadyLine:"Minden játékosnak Kész-re kell nyomnia a telefonján.",spaceStartLine:"A SPACE elindítja a kört, ha elég játékos van.",setupControlsLine:"Ennél a játéknál itt állíthatók be a kör részletei.",afterRoundSwitchLine:"A kör végén újra szabadon válthatsz játékot.",autoStartsWhenReadyLine:"Amint mindenki újra kész, a kör automatikusan indul.",readyVisibleLine:"A készültségi állapot itt követhető.",setupFollowsTitle:"Következő: Beállítások",readyToStartTitle:"Indulásra kész",backToMenu:"Vissza a menübe",backToMenuShort:"Menü",gameLobbySubtitle:"Állítsátok be a kört és indulhat a játék!",gameLobbySetupTitle:"Kör beállításai",characterSelecting:"Karakterválasztás",morePlayers:e=>`+${e} további játékos`,errorLabel:"Hiba",roomPrefix:"Szoba",hostCreatingRoom:"Szoba létrehozása ...",hostConnecting:"Csatlakozás a szerverhez ...",scanQr:"Olvasd be a QR-kódot vagy nyisd meg a linket telefonon",hostPageHint:"Telefonon mindig a kijelzett kontroller linket vagy QR-kódot használd.",serverOnline:"Szerver online",serverOffline:"Szerver offline",readyNextTitle:"Készen a következő körre",lifecycle:e=>{switch(e){case"lobby":return"váróterem";case"game_selected":return"kiválasztva";case"round_intro":return"bevezető";case"countdown":return"visszaszámlálás";case"playing":return"játékban";case"locked":return"zárolva";case"result":return"eredmény";case"scoreboard":return"ranglista";case"finished":return"vége";default:return e}}},...kn};function O(e){return Sn[yt(e)]}const Et={...Zt},Cn=new Set(["round_intro","countdown","playing","locked","result","scoreboard","finished"]);function Ln(e){return e?Et[e]??null:null}function Tt(e){if(!e.room)return{kind:"boot"};if(e.sceneOverride==="catalog")return{kind:"shell"};const n=St(e.room),t=Ln(e.room.selectedGameId);return n&&t&&Cn.has(n)?{kind:"game",game:t}:{kind:"shell"}}function En(e){return(e==null?void 0:e.roundCompletionMode)==="wait_for_ready"}const st="opl-shell-styles",Tn=`
.opl-rules-preview { padding: 12px 16px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); line-height: 1.5; }
.opl-rules-preview summary { cursor: pointer; font-weight: 700; padding: 6px 0; }
.opl-rules-preview h3 { margin: 16px 0 6px; }
.opl-rules-preview ul { margin: 0; padding-left: 22px; }
.opl-shell {
  position: fixed;
  inset: 0;
  display: grid;
  grid-template-rows: 58px minmax(0, 1fr);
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
  gap: 12px;
  padding: 0 18px;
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
  z-index: 90;
  display: flex;
  flex-direction: column;
  background: #0b1024;
  border: 2px solid rgba(245, 158, 11, 0.65);
  border-radius: 18px;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.72);
  overflow: hidden;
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
  .opl-shell { grid-template-columns: minmax(0, 1fr); }
  .opl-rail {
    position: absolute;
    inset: 58px 0 0 auto;
    height: calc(100% - 58px);
    box-shadow: var(--shadow-modal);
  }
}

@media (max-width: 640px) {
  .opl-rail { width: 220px; }
  .opl-main { padding: 18px 16px; }
}
`;function Pn(){if(document.getElementById(st))return;const e=document.createElement("style");e.id=st,e.textContent=Tn,document.head.appendChild(e)}const Pt={swords:"M3.5 3.5h3l10 10-3 3-10-10v-3zM20.5 3.5h-3l-4.2 4.2 3 3L20.5 6.5v-3zM6 17l-2.5 2.5M18 17l2.5 2.5M14.5 14.5L17 17l-2 2-2.5-2.5",brush:"M4 20c0-2 1-3 3-3 1.7 0 3 1.3 3 3H4zM10 17l9-9a2.1 2.1 0 0 0-3-3l-9 9",cards:"M9 8.5h7.5a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H9a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 9 8.5zM11 5.6l6.6-1.8a1.5 1.5 0 0 1 1.8 1l2 7.6M12.7 13.4h.01",chat:"M20 12a7 7 0 0 1-7 7H8l-4 3v-4.4A7 7 0 0 1 6.5 6.4 7 7 0 0 1 13 5a7 7 0 0 1 7 7z",cannon:"M3 18h5M5.5 18v-3M8 15l10-6M8 15l-1.5-3L17 6l1.5 3M19 19h2M15 19h2",car:"M4 15h16M5 15l1.6-4.4A2 2 0 0 1 8.5 9h7a2 2 0 0 1 1.9 1.6L19 15M5 15v3M19 15v3M8 18.5h1M15 18.5h1",bird:"M3.5 10.5c3.2-4.5 6.4-4.5 8.5 0 2.1-4.5 5.3-4.5 8.5 0M8 17c2-3 4.2-3 5.8 0",mask:"M4.5 6.5c5-1.6 10-1.6 15 0 0 7-3 12.5-7.5 12.5S4.5 13.5 4.5 6.5zM8.5 11c.9-.8 2.1-.8 3 0M12.5 11c.9-.8 2.1-.8 3 0M10 15.5c1.3.9 2.7.9 4 0",bolt:"M13 3L5 14h6l-1 7 8-11h-6l1-7z",sparkles:"M12 4l1.7 4.3L18 10l-4.3 1.7L12 16l-1.7-4.3L6 10l4.3-1.7L12 4zM18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8z",wand:"M5 19L15 9M15 9l1.5-1.5a2.1 2.1 0 0 1 3 3L18 12M9 4v3M7.5 5.5h3M18 15v2.5M16.75 16.25h2.5",tower:"M8 20V9l4-4 4 4v11M8 20h8M6 20h12M10.5 20v-4h3v4M9 9h6",drama:"M3 4.5h8v6.5a4 4 0 0 1-8 0V4.5zM5.5 7h.01M8.5 7h.01M5.5 9.5c.9.7 2.1.7 3 0M13 8.5h8V15a4 4 0 0 1-8 0V8.5zM15.5 11h.01M18.5 11h.01M15.5 14c.9-.7 2.1-.7 3 0",question:"M9 9a3 3 0 1 1 4.2 2.8c-.8.4-1.2 1-1.2 1.9v.6M12 18h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",ghost:"M5 20V10a7 7 0 0 1 14 0v10l-2.3-1.8L14.4 20 12 18.2 9.6 20l-2.3-1.8L5 20zM9.5 10h.01M14.5 10h.01",hand:"M9 12V5.5a1.5 1.5 0 0 1 3 0V11M12 11V4.5a1.5 1.5 0 0 1 3 0V11M15 11V6.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a5 5 0 0 1-4.3-2.5L6 15.5a1.6 1.6 0 0 1 2.6-1.9L9 14",grid:"M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",puck:"M12 6c4.4 0 8 1.1 8 2.5v7c0 1.4-3.6 2.5-8 2.5s-8-1.1-8-2.5v-7C4 7.1 7.6 6 12 6zM4 8.5c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5",star:"M12 4l2.4 5.2 5.6.7-4.1 3.9 1.1 5.6-5-2.8-5 2.8 1.1-5.6L4 9.9l5.6-.7L12 4z"},Rn="star";function zn(e){return typeof e=="string"&&e in Pt}function Rt(e,n,t){if(n)return`<img src="${n}" alt="" width="${t}" height="${t}" class="opl-glyph-img" />`;const o=zn(e)?e:Rn;return`<svg viewBox="0 0 24 24" width="${t}" height="${t}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${Pt[o]}" /></svg>`}const Mn={catalog:"M4 5h6v6H4zM14 5h6v6h-6zM4 15h6v4H4zM14 15h6v4h-6z",settings:"M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-3-1.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0-1.2-2.9H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.3-3l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 2.9-1.2V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 3 1.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.6 1z",theme:"M12 3v2M12 19v2M5 12H3M21 12h-2M6.3 6.3L4.9 4.9M19.1 19.1l-1.4-1.4M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",crown:"M4 8l3.5 3L12 5l4.5 6L20 8l-1.5 10h-13L4 8z",phone:"M9 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM11 18h2",kick:"M9 9l6 6M15 9l-6 6M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",users:"M15.5 20v-2a3.5 3.5 0 0 0-3.5-3.5H7A3.5 3.5 0 0 0 3.5 18v2M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20.5 20v-2a3.5 3.5 0 0 0-2.6-3.4M16 4.1a3.5 3.5 0 0 1 0 6.8",back:"M15 5l-7 7 7 7",play:"M7 5l11 7-11 7V5z",fullscreen:"M8 4H4v4M16 4h4v4M20 16v4h-4M4 16v4h4",dots:"M6 12h.01M12 12h.01M18 12h.01",check:"M5 12.5l4.5 4.5L19 7"};function ie(e,n,t=1.7){return`<svg viewBox="0 0 24 24" width="${n}" height="${n}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="${t}" stroke-linecap="round" stroke-linejoin="round"><path d="${Mn[e]}" /></svg>`}const An={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function P(e){return String(e).replace(/[&<>"']/g,n=>An[n]??n)}const it={mode:"Játékmód","art style":"Vizuális stílus",difficulty:"Nehézség","unlock run":"Kör feloldása",wave:"Hullám",classic:"Klasszikus",rounds:"Körök száma","round count":"Körök száma",time:"Időkorlát",duration:"Időtartam",speed:"Sebesség",teams:"Csapatok","team mode":"Csapatmód",map:"Pálya",arena:"Aréna","score limit":"Célpontszám",points:"Pontszám",goal:"Cél",category:"Kategória",categories:"Kategóriák",language:"Nyelv",weapons:"Fegyverek","friendly fire":"Baráti tűz",bots:"Botok",ai:"Botok",preset:"Előbeállítás",variant:"Változat",fast:"Gyors",normal:"Normál",hard:"Nehéz",easy:"Könnyű",short:"Rövid",medium:"Közepes",long:"Hosszú",standard:"Normál",chaos:"Káosz",random:"Véletlenszerű",all:"Mind",none:"Nincs",off:"Ki",on:"Be",ready:"Kész",confirm:"Megerősítés",start:"Indítás"};function fe(e){const n=String(e??"").trim();if(!n)return"";const t=n.toLowerCase();return it[t]?it[t]:n}function zt(e){var t;const n=((t=e.visual)==null?void 0:t.accent)??"#F59E0B";return`--tile-accent:${P(n)};--tile-tint:color-mix(in srgb, ${P(n)} 18%, var(--surface));`}function $n(e,n){var o,a,r;const t=((o=e.visual)==null?void 0:o.eyebrow)??"";return`
    <button type="button" class="opl-tile" style="${zt(e)}"
            data-action="select-game" data-game-id="${P(e.id)}"
            aria-label="${P(e.displayName)}">
      <span class="opl-tile-art">${Rt((a=e.visual)==null?void 0:a.icon,(r=e.visual)==null?void 0:r.iconPath,40)}</span>
      <span class="opl-tile-body">
        ${t?`<span class="opl-tile-eyebrow">${P(t)}</span>`:""}
        <span class="opl-tile-name">${P(e.displayName)}</span>
        <span class="opl-tile-meta">${ie("users",13)}${e.minPlayers}–${e.maxPlayers}</span>
      </span>
    </button>
  `}function jn(e,n,t,o){const a=String(n),r=e.options.map(l=>`
        <button type="button" class="opl-option"
                aria-pressed="${l.id===a?"true":"false"}"
                ${t?"disabled":""}
                data-action="setup-select"
                data-action-key="${P(e.actionKey??e.id)}"
                data-value="${P(l.id)}">
          ${P(fe(l.label))}
        </button>`).join("");return`
    <div class="opl-field">
      <p class="opl-field-label">${P(fe(e.label))}</p>
      <div class="opl-options">${r}</div>
    </div>
  `}function Gn(e,n,t){const o=String(n)===e.onValue,a=o?e.offValue:e.onValue;return`
    <button type="button" class="opl-toggle" aria-pressed="${o?"true":"false"}"
            ${t?"disabled":""}
            data-action="setup-select"
            data-action-key="${P(e.actionKey??e.id)}"
            data-value="${P(a)}"
            ${e.description?`title="${P(e.description)}"`:""}>
      <span class="opl-toggle-box" aria-hidden="true">✓</span>
      <span class="opl-toggle-text">${P(fe(e.label))}</span>
    </button>
  `}function Hn(e,n,t){const o=typeof n=="number"?n:Number(n),a=Number.isFinite(o)?o:e.defaultValue,r=P(e.actionKey??e.id),l=(c,m,d)=>`
    <button type="button" ${d||t?"disabled":""}
            data-action="setup-number" data-action-key="${r}"
            data-value="${a+c}" aria-label="${P(e.label)} ${m}">${m}</button>`;return`
    <div class="opl-field">
      <p class="opl-field-label">${P(fe(e.label))}</p>
      <div class="opl-stepper">
        ${l(-e.step,"−",a-e.step<e.min)}
        <output>${a}</output>
        ${l(e.step,"+",a+e.step>e.max)}
      </div>
    </div>
  `}function In(e,n,t,o){const a=e.lobbySetup;if(!a)return"";const r=a.fields.filter(y=>Yt(y,a.fields,n)),l=y=>{const x=n[y.settingKey??y.id]??y.defaultValue;return y.kind==="select"?jn(y,x,t):y.kind==="toggle"?Gn(y,x,t):Hn(y,x,t)},c=[];for(const y of r){const x=y.group??null,b=c[c.length-1],L=x!==null?c.find(s=>s.title===x):(b==null?void 0:b.title)===null?b:void 0;if(L){L.html.push(l(y));continue}c.push({title:x,html:[l(y)]})}const m=c.map(y=>y.title===null?y.html.join(""):`
        <div class="opl-group">
          <p class="opl-group-title">${P(fe(y.title))}</p>
          <div class="opl-group-body">${y.html.join("")}</div>
        </div>
      `).join(""),d=a.confirmation,v=d?n[d.settingKey]===!0:!1,u=d?`<div class="opl-field">
         <div class="opl-options">
           <button type="button" class="opl-option" aria-pressed="${v?"true":"false"}"
                   ${t?"disabled":""}
                   data-action="setup-confirm" data-action-type="${P(d.actionType)}">
             ${P(fe(d.label??"Indítás feloldása"))}
           </button>
         </div>
       </div>`:"",p=e.playerSetup,k=(p==null?void 0:p.kind)==="choice"&&p.assignment==="balanced-random"?`<button type="button" class="opl-option" data-action="setup-confirm" data-action-type="shuffle-player-setup" ${t?"disabled":""}>${P(p.shuffleLabel??O(o).shuffleTeams)}</button>`:"";return m+k+u}function qn(e,n,t,o){return e?Vn(e,n,t,o):""}function Vn(e,n,t,o){var r,l,c;const a=O(t);return`
    <section class="opl-open-card" style="${zt(e)}">
      <div class="opl-setup">
        <div class="opl-setup-head">
          <span class="opl-setup-badge">${Rt((r=e.visual)==null?void 0:r.icon,(l=e.visual)==null?void 0:l.iconPath,30)}</span>
          <div class="opl-setup-title">
            <p class="opl-tile-eyebrow">${P(((c=e.visual)==null?void 0:c.eyebrow)??a.shellSetupKicker)}</p>
            <p class="opl-tile-name" style="font-size:19px;min-height:0">${P(e.displayName)}</p>
          </div>
          <button type="button" class="opl-back" data-action="back">
            ${ie("back",15)}${P(a.shellBackToCatalog)}
          </button>
        </div>
        ${In(e,n,o,t)}
      </div>
    </section>
  `}function Fn(e){return e.games.map(n=>$n(n)).join("")}function Bn(e){const n=e.trim().split(/\s+/).filter(Boolean);return n.length===0?"?":n.length===1?n[0].slice(0,2).toUpperCase():(n[0][0]+n[1][0]).toUpperCase()}function Nn(e){const n=e.replace("#",""),t=n.length===3?n.split("").map(l=>l+l).join(""):n,o=Number.parseInt(t,16);if(!Number.isFinite(o)||t.length!==6)return"#ffffff";const a=[o>>16&255,o>>8&255,o&255].map(l=>{const c=l/255;return c<=.03928?c/12.92:((c+.055)/1.055)**2.4});return .2126*a[0]+.7152*a[1]+.0722*a[2]>.45?"#1d1d1b":"#ffffff"}function On(e,n){const t=O(n.language),o=[];e.id===n.hostControlHolderId&&o.push(`<span class="opl-badge opl-badge-crown" title="${P(t.hostControlDelegatedTitle)}">${ie("crown",16)}</span>`),e.id===n.hostControlRequestId&&o.push(`<span class="opl-badge opl-badge-phone" title="${P(t.hostControlRequestTitle)}">${ie("phone",16)}</span>`),e.isReady&&o.push(`<span class="opl-badge opl-badge-ready" title="${P(t.ready)}">${ie("check",16,2.1)}</span>`);const a=n.canKick?`<button type="button" class="opl-kick" data-action="kick" data-player-id="${P(e.id)}" aria-label="${P(t.kickPlayer(e.name))}">${ie("kick",17)}</button>`:"",r=e.selectedCharacterName?`<span class="opl-field-hint" style="display:block;font-size:11px">${P(e.selectedCharacterName)}</span>`:"";return`
    <div class="opl-player${e.connected?"":" is-offline"}">
      <span class="opl-avatar" style="background:${P(e.color)};color:${Nn(e.color)}">${e.avatar?`<img src="${P(e.avatar)}" alt="" width="30" height="30" style="border-radius:50%;object-fit:cover" />`:P(Bn(e.name))}</span>
      <span class="opl-player-name">${P(e.name)}${r}</span>
      ${o.join("")}
      ${a}
    </div>
  `}function Dn(e){const n=O(e.language),t=e.qrDataUrl?`<img class="opl-qr" src="${e.qrDataUrl}" alt="${P(n.scanQr)}" />`:"";return`
    <div class="opl-room-card">
      <p class="opl-room-label">${P(n.roomPrefix)}</p>
      <p class="opl-room-code">${P(e.roomCode)}</p>
      ${t}
      <button type="button" data-action="open-solo-controller" class="opl-solo-btn">📱 1 fős próba (Kontroller)</button>
    </div>
  `}function Kn(e){const n=O(e.language);return e.players.length===0?`<div class="opl-roster-empty">${P(n.shellRosterEmpty)}</div>`:e.players.map(t=>On(t,e)).join("")}const $e="data-opl-shell",Ke="opl:open-host-controls",We="opl:toggle-fullscreen",dt={head:"",catalog:"",room:"",roster:"",action:""};function Wn(e){return[e.id,e.name,e.avatar??"",e.color,e.isReady?"1":"0",e.connected?"1":"0",e.selectedCharacterName??""].join(":")}function _n(e,n){var o;const t=e.room;return{roomCode:(t==null?void 0:t.code)??"----",joinUrl:(t==null?void 0:t.joinUrl)??"",qrDataUrl:n,players:(t==null?void 0:t.players)??[],language:(t==null?void 0:t.language)??e.preferredLanguage,canKick:Ct(t),hostControlHolderId:(t==null?void 0:t.hostControl.holderPlayerId)??null,hostControlRequestId:((o=t==null?void 0:t.hostControl.pendingRequest)==null?void 0:o.playerId)??null}}function Un(e,n){const t=O(n),o=e.room,a=(o==null?void 0:o.players)??[],r=o==null?void 0:o.availableGames.find(m=>m.id===o.selectedGameId);if(Ge(o))return{label:t.shellRoundRunning,icon:"play",enabled:!1,note:null};if(!r)return{label:t.shellStartRound,icon:"play",enabled:!1,note:t.noActiveGameSelectLine};const c=Xt(r,o==null?void 0:o.selectedGameSettings)-a.length;if(c>0)return{label:t.shellStartRound,icon:"play",enabled:!1,note:t.shellNeedsPlayers(c)};if(En(r)){const m=a.filter(d=>d.isReady).length;return{label:t.shellReadyCount(m,a.length),icon:"check",enabled:!1,note:t.autoReadyLine}}return{label:t.shellStartRound,icon:"play",enabled:!0,note:null}}function Jn(e){Pn();const n=document.createElement("div");n.className="opl-shell",n.hidden=!0,n.innerHTML=`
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
    <aside class="opl-solo-drawer" data-section="solo-drawer" hidden>
      <div class="opl-solo-head">
        <span>📱 1 FŐS PRÓBA (KONTROLLER)</span>
        <div style="display:flex;gap:6px;">
          <button type="button" class="opl-top-btn" data-action="popout-solo-controller" title="Megnyitás új ablakban">↗</button>
          <button type="button" class="opl-top-btn" data-action="close-solo-controller" title="Bezárás">✕</button>
        </div>
      </div>
      <iframe class="opl-solo-frame" data-section="solo-frame" title="Telefonos kontroller"></iframe>
    </aside>
  `,document.body.appendChild(n);const t=s=>n.querySelector(`[data-section="${s}"]`),o={kicker:t("kicker"),title:t("title"),open:t("open"),catalog:t("catalog"),room:t("room"),rosterLabel:t("roster-label"),roster:t("roster"),start:t("start"),note:t("note"),soloDrawer:t("solo-drawer"),soloFrame:t("solo-frame")},a={catalog:n.querySelector('[data-dock="catalog"]'),fullscreen:n.querySelector('[data-dock="fullscreen"]'),settings:n.querySelector('[data-dock="settings"]')};function r(s,h){const f={catalog:s.shellBackToCatalog,fullscreen:document.fullscreenElement?s.exitFullscreen:s.fullscreen,settings:s.shellSetupKicker};for(const[C,T]of Object.entries(f))a[C].setAttribute("aria-label",T),a[C].title=T}let l={...dt},c=null,m=null,d=null,v=!1,u=!1;function p(s){!s||s===d||(d=s,Xe.toDataURL(s,{margin:1,width:264,errorCorrectionLevel:"M",color:{dark:Ce.light.color.text,light:Ce.light.color.surfaceRaised}}).then(h=>{u||d!==s||(m=h,l.room="",k(e.getState()))}).catch(()=>{d===s&&(d=null)}))}function k(s){const h=s.room;if(!h)return;const f=h.language??s.preferredLanguage,C=O(f),T=at(h.theme);r(C),T!==c&&(dn(n,T),c=T);const A=h.availableGames.find($=>$.id===h.selectedGameId),j=_n(s,m),G=Un(s,f),N=Ge(h);p(h.joinUrl);const R=`${f}:${(A==null?void 0:A.displayName)??""}`;R!==l.head&&(l.head=R,o.kicker.textContent=A?C.shellSetupKicker:C.shellKicker,o.title.textContent=A?A.displayName:C.shellTitle);const q=[f,h.selectedGameId??"",N?"1":"0",h.availableGames.map($=>$.id).join(","),JSON.stringify(h.selectedGameSettings??{})].join("|");q!==l.catalog&&(l.catalog=q,o.open.innerHTML=qn(A,h.selectedGameSettings??{},f,N),o.catalog.hidden=!!A,o.catalog.innerHTML=A?"":Fn({games:h.availableGames,selectedGameId:h.selectedGameId,settings:h.selectedGameSettings??{}}));const V=`${h.code}|${m?"1":"0"}|${f}`;V!==l.room&&(l.room=V,o.room.innerHTML=Dn(j));const S=[f,j.canKick?"1":"0",j.hostControlHolderId??"",j.hostControlRequestId??"",h.players.map(Wn).join(";")].join("|");S!==l.roster&&(l.roster=S,o.rosterLabel.innerHTML=`<span>${P(C.players)}</span><span>${h.players.length}</span>`,o.roster.innerHTML=Kn(j));const z=`${G.label}|${G.enabled?"1":"0"}|${G.note??""}|${s.error??""}`;if(z!==l.action){l.action=z,o.start.innerHTML=`${ie(G.icon,18)}<span>${P(G.label)}</span>`,o.start.disabled=!G.enabled;const $=s.error??G.note;o.note.textContent=$??"",o.note.classList.toggle("is-error",!!s.error),o.note.style.display=$?"block":"none"}}function y(s){s!==v&&(v=s,n.hidden=!s,document.documentElement.setAttribute($e,s?"on":"off"),s||(l={...dt},c=null))}n.addEventListener("click",s=>{var A,j,G,N;const h=s.target,f=h==null?void 0:h.closest("[data-action]");if(!f)return;const C=e.getState(),T=((A=C.room)==null?void 0:A.selectedGameId)??null;switch(f.dataset.action){case"select-game":{const R=f.dataset.gameId;R&&e.selectGame(R);break}case"back":e.returnToGameSelection();break;case"start-round":e.startRound();break;case"open-solo-controller":{const R=(j=C.room)==null?void 0:j.joinUrl;if(R)if(!o.soloDrawer.hidden)o.soloDrawer.hidden=!0;else{let V=R;try{const S=new URL(R,window.location.origin);V=`${window.location.origin}${S.pathname}${S.search}${S.hash}`}catch{}o.soloFrame.src!==V&&(o.soloFrame.src=V),o.soloDrawer.hidden=!1}break}case"close-solo-controller":o.soloDrawer.hidden=!0;break;case"popout-solo-controller":{const R=(G=C.room)==null?void 0:G.joinUrl;R&&window.open(R,"partybox_solo_ctrl","width=430,height=780");break}case"kick":{const R=f.dataset.playerId;R&&e.kickPlayer(R);break}case"setup-select":case"setup-number":{const R=f.dataset.actionKey,q=f.dataset.value;if(T&&R&&q!==void 0){const V=f.dataset.action==="setup-number"?Number(q):q;e.sendGameHostAction(T,{type:"configure-lobby",[R]:V})}break}case"setup-confirm":{const R=f.dataset.actionType;T&&R&&e.sendGameHostAction(T,{type:R});break}case"show-catalog":e.returnToGameSelection();break;case"toggle-theme":e.setTheme(at((N=C.room)==null?void 0:N.theme)==="dark"?"light":"dark");break;case"open-settings":window.dispatchEvent(new CustomEvent(Ke));break;case"toggle-fullscreen":window.dispatchEvent(new CustomEvent(We));break}});const x=s=>{var C;if(!v||s.metaKey||s.ctrlKey||s.altKey)return;const h=document.activeElement;if(h instanceof HTMLInputElement||h instanceof HTMLTextAreaElement)return;if(s.code==="Space"){s.preventDefault(),e.startRound();return}const f=/^Digit([1-9])$/.exec(s.code);if(f){const T=(C=e.getState().room)==null?void 0:C.availableGames[Number(f[1])-1];T&&e.selectGame(T.id)}};window.addEventListener("keydown",x);const b=()=>{v&&k(e.getState())};document.addEventListener("fullscreenchange",b);const L=e.subscribe(s=>{u||(y(Qn(s)),v&&k(s))});return()=>{u=!0,L(),window.removeEventListener("keydown",x),document.removeEventListener("fullscreenchange",b),document.documentElement.removeAttribute($e),n.remove()}}function Qn(e){return Tt(e).kind==="shell"}function ct(e){return!!(e.fullscreenElement??e.webkitFullscreenElement)}async function Zn(e){const n=e.documentElement;if(typeof n.requestFullscreen=="function"){await n.requestFullscreen();return}typeof n.webkitRequestFullscreen=="function"&&await n.webkitRequestFullscreen()}async function Yn(e){if(typeof e.exitFullscreen=="function"){await e.exitFullscreen();return}typeof e.webkitExitFullscreen=="function"&&await e.webkitExitFullscreen()}function Xn(e){const n=document,t=document.createElement("div");ye(t),_(t,{position:"fixed",right:w.offset.edge,bottom:`calc(${w.offset.dockBottom} + 64px)`,zIndex:w.zIndex.dock,pointerEvents:"auto",display:"flex",flexDirection:"column",alignItems:"center",gap:"10px",justifyContent:"center"});const a=vt("Vollbild",`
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
  `);t.appendChild(a),document.body.appendChild(t);function r(){var y;const u=e.getState(),p=O(((y=u.room)==null?void 0:y.language)??u.preferredLanguage),k=ct(n);xt(a,{active:k,label:k?`${p.exitFullscreen} (F)`:`${p.fullscreen} (F)`})}function l(){const u=document.documentElement.getAttribute($e)==="on";t.style.display=u?"none":"flex"}async function c(){try{if(ct(n)){await Yn(n);return}await Zn(n)}catch{r()}}function m(u){if(u.repeat)return;const p=u.target,k=p==null?void 0:p.tagName,y=k==="INPUT"||k==="TEXTAREA"||k==="SELECT"||(p==null?void 0:p.isContentEditable)===!0,x=u.key.toLowerCase();if(!y){if(x==="f"){u.preventDefault(),c();return}if(x==="g"){if(!e.getState().room)return;u.preventDefault(),e.returnToGameSelection();return}}}a.addEventListener("click",u=>{u.currentTarget.blur(),c()}),n.addEventListener("fullscreenchange",r),n.addEventListener("webkitfullscreenchange",r),window.addEventListener("keydown",m);const d=()=>{c()};window.addEventListener(We,d);const v=e.subscribe(()=>{r(),l()});return r(),l(),()=>{n.removeEventListener("fullscreenchange",r),n.removeEventListener("webkitfullscreenchange",r),window.removeEventListener("keydown",m),window.removeEventListener(We,d),v(),t.remove()}}function eo(){var v;if(typeof window>"u"||typeof document>"u"||typeof navigator>"u")return()=>{};const e=navigator;if(!((v=e.wakeLock)!=null&&v.request))return()=>{};let n=!0,t=null,o=!1;const a=()=>{t==null||t.removeEventListener("release",a),t=null,n&&document.visibilityState==="visible"&&window.setTimeout(()=>{l()},1e3)},r=()=>{if(!t)return;const u=t;t=null,u.removeEventListener("release",a),u.release().catch(()=>{})},l=async()=>{if(!(!n||document.visibilityState!=="visible"||t||o)){o=!0;try{const u=await e.wakeLock.request("screen");if(!n||document.visibilityState!=="visible"){u.release().catch(()=>{});return}t=u,t.addEventListener("release",a)}catch{t=null}finally{o=!1}}},c=()=>{document.visibilityState==="visible"&&l()},m=()=>{t||l()};l(),document.addEventListener("visibilitychange",c),window.addEventListener("pointerdown",m,{passive:!0}),window.addEventListener("touchstart",m,{passive:!0}),window.addEventListener("keydown",m),window.addEventListener("focus",m),window.addEventListener("pageshow",m);const d=window.setInterval(m,3e4);return()=>{n=!1,document.removeEventListener("visibilitychange",c),window.removeEventListener("pointerdown",m),window.removeEventListener("touchstart",m),window.removeEventListener("keydown",m),window.removeEventListener("focus",m),window.removeEventListener("pageshow",m),window.clearInterval(d),r()}}function to(e){const n=document.createElement("div");n.setAttribute("role","status"),n.setAttribute("aria-live","polite"),n.style.cssText="position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:10000;padding:10px 20px;border-radius:999px;background:rgba(15,23,42,0.95);border:1px solid rgba(245,158,11,0.55);color:#fde68a;text-align:center;font:700 14px Inter,system-ui,sans-serif;box-shadow:0 12px 32px rgba(0,0,0,0.55);pointer-events:none",document.body.append(n);const t=e.subscribe(o=>{n.hidden=o.connected||!o.room,n.textContent=O(o.preferredLanguage).reconnectingToRoom});return()=>{t(),n.remove()}}const Mt="open-party-lab.host-sound-effects-volume",_e=1,At=new WeakSet,he=new Set;let qe=null;function $t(e){return Number.isFinite(e)?Math.max(0,Math.min(1,e)):_e}function jt(){if(typeof window>"u"||typeof window.localStorage>"u")return _e;const e=window.localStorage.getItem(Mt);return e===null?_e:$t(Number(e))}function no(e){At.add(e)}function oo(){if(typeof AudioNode>"u"||qe)return;qe=AudioNode.prototype.connect;const e=qe,n=function(t,...o){const a=this.context;if(t!==a.destination||At.has(a)||typeof OfflineAudioContext<"u"&&a instanceof OfflineAudioContext)return Reflect.apply(e,this,[t,...o]);let r;for(const l of he)if(l.context===a){r=l.gain;break}return r||(r=a.createGain(),r.gain.value=jt(),he.add({context:a,gain:r}),Reflect.apply(e,r,[a.destination]),a.addEventListener("statechange",()=>{if(a.state==="closed")for(const l of he)l.context===a&&he.delete(l)})),Reflect.apply(e,this,[r,...o]),t};AudioNode.prototype.connect=n}function ao(e){const n=$t(e);typeof window<"u"&&typeof window.localStorage<"u"&&window.localStorage.setItem(Mt,String(n));for(const t of he){if(t.context.state==="closed"){he.delete(t);continue}const o=t.context.currentTime;t.gain.gain.cancelScheduledValues(o),t.gain.gain.setTargetAtTime(n,o,.02)}return n}function Gt(e){var t,o;const n=(t=e.room)==null?void 0:t.selectedGameId;return n?(o=e.room)==null?void 0:o.availableGames.find(a=>a.id===n):void 0}function ro(e){var n;return en((n=Gt(e))==null?void 0:n.hostChrome)}const Ht="lobby",et="default",ut=["pointerdown","keydown","touchstart"];function Ue(e,n){return{...e,bpm:n.bpm??110,rootMidi:n.rootMidi??52,masterGain:n.masterGain??.16}}const je={calmFocus:{bars:64,legato:!0,leadPattern:[0,null,null,null,null,null,7,null,null,null,null,null,4,null,null,null,2,null,null,null,null,null,null,null,7,null,null,null,null,null,null,null,4,null,null,null,null,null,9,null,null,null,null,null,7,null,null,null,2,null,null,null,null,null,null,null,0,null,null,null,null,null,null,null],bassPattern:[0,null,null,null,null,null,null,null,7,null,null,null,null,null,null,null],padPattern:[0,null,null,null],barProgression:[0,0,5,5,9,9,5,7,0,0,5,5,9,7,5,0,9,9,5,5,0,0,7,7,5,5,0,9,5,7,0,0,0,5,9,7,5,0,5,7,9,5,0,0,5,9,7,7,5,0,9,9,7,5,0,5,9,7,5,0,5,7,0,0],kickPattern:[],snarePattern:[],hatPattern:[],leadWave:"sine",bassWave:"sine",padWave:"sine",padChordIntervals:[0,7,12,16],leadGain:.038,bassGain:.06,padGain:.1,drumGain:0,lowpassHz:1400},calmReveal:{bars:64,legato:!0,leadPattern:[4,null,null,null,7,null,null,null,12,null,null,null,null,null,7,null,9,null,null,null,null,null,7,null,4,null,null,null,null,null,null,null,7,null,null,null,12,null,null,null,14,null,null,null,12,null,null,null,7,null,null,null,null,null,4,null,0,null,null,null,null,null,null,null],bassPattern:[0,null,null,null,null,null,null,null,7,null,null,null,null,null,null,null],padPattern:[0,null,null,null],barProgression:[0,0,5,5,9,9,7,7,5,5,0,0,9,5,7,0,0,9,5,7,0,9,5,7,5,5,0,0,9,7,0,0,5,9,0,7,5,5,9,7,0,5,9,5,0,0,7,7,9,9,5,0,7,5,9,7,5,0,5,9,7,5,0,0],kickPattern:[.2,0,0,0,0,0,0,0,.12,0,0,0,0,0,0,0],snarePattern:[],hatPattern:[],leadWave:"triangle",bassWave:"sine",padWave:"sine",padChordIntervals:[0,7,12,16],leadGain:.035,bassGain:.055,padGain:.085,drumGain:.06,lowpassHz:1750},lobby:{leadPattern:[0,null,7,null,3,null,10,null,7,null,12,null,10,null,7,null],bassPattern:[0,null,null,null,-5,null,null,null,-2,null,null,null,-5,null,null,null],padPattern:[0,null,3,null],barProgression:[0,-5,-2,3],kickPattern:[1,0,0,0,.7,0,0,0,1,0,0,0,.7,0,0,0],snarePattern:[0,0,0,0,0,0,.7,0,0,0,0,0,0,0,.7,0],hatPattern:[.24,0,.18,0,.22,0,.18,0,.24,0,.18,0,.22,0,.18,0],leadWave:"triangle",bassWave:"sine",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.075,bassGain:.1,padGain:.08,drumGain:.16,lowpassHz:2200},battle:{leadPattern:[0,null,3,null,7,null,10,null,12,null,10,null,7,5,3,null],bassPattern:[0,null,0,null,-5,null,-5,null,-2,null,-2,null,-5,null,-5,null],padPattern:[0,null,-2,null],barProgression:[0,-5,-2,-7],kickPattern:[1,0,.45,0,.8,0,.32,0,1,0,.45,0,.8,0,.32,0],snarePattern:[0,0,0,.12,0,0,.7,0,0,0,0,.12,0,0,.78,0],hatPattern:[.18,.14,.18,.14,.2,.14,.18,.14,.18,.14,.18,.14,.2,.14,.18,.14],leadWave:"square",bassWave:"sawtooth",padWave:"triangle",padChordIntervals:[0,7,10],leadGain:.07,bassGain:.12,padGain:.065,drumGain:.18,lowpassHz:2400},frostfire:{leadPattern:[0,null,3,null,7,null,10,null,7,null,12,null,10,null,3,null],bassPattern:[0,null,null,null,-5,null,null,null,-2,null,null,null,-5,null,null,null],padPattern:[0,null,3,null],barProgression:[0,-5,-2,3],kickPattern:[.72,0,0,0,.42,0,0,0,.72,0,0,0,.42,0,0,0],snarePattern:[0,0,0,0,0,0,.34,0,0,0,0,0,0,0,.34,0],hatPattern:[.08,0,.06,0,.1,0,.06,0,.08,0,.06,0,.1,0,.06,0],leadWave:"triangle",bassWave:"sine",padWave:"sine",padChordIntervals:[0,3,7,12],leadGain:.075,bassGain:.12,padGain:.075,drumGain:.11,lowpassHz:1900},chase:{leadPattern:[0,3,7,10,12,10,7,3,0,3,7,10,12,15,10,7],bassPattern:[0,null,-5,null,0,null,-2,null,0,null,-5,null,0,null,-2,null],padPattern:[0,null,7,null],barProgression:[0,-2,-5,-2],kickPattern:[1,0,.5,0,.85,.3,.42,0,1,0,.5,0,.85,.3,.42,0],snarePattern:[0,0,0,.1,0,0,.76,0,0,0,0,.1,0,0,.76,0],hatPattern:[.22,.18,.22,.18,.22,.18,.22,.18,.22,.18,.22,.18,.22,.18,.22,.18],leadWave:"square",bassWave:"triangle",padWave:"sine",padChordIntervals:[0,5,12],leadGain:.075,bassGain:.115,padGain:.05,drumGain:.18,lowpassHz:2800},arcade:{leadPattern:[0,null,7,12,7,null,10,7,0,null,5,7,10,7,5,null],bassPattern:[0,null,null,0,-5,null,null,-5,-2,null,null,-2,-5,null,null,-5],padPattern:[0,7,5,7],barProgression:[0,-5,-2,0],kickPattern:[1,0,.35,0,.8,0,.35,0,1,0,.35,0,.8,0,.35,0],snarePattern:[0,0,0,0,0,0,.8,0,0,0,0,0,0,0,.8,0],hatPattern:[.24,.1,.2,.1,.24,.1,.2,.1,.24,.1,.2,.1,.24,.1,.2,.1],leadWave:"triangle",bassWave:"square",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.08,bassGain:.11,padGain:.05,drumGain:.18,lowpassHz:3e3},mystery:{leadPattern:[0,null,null,7,null,null,3,null,-2,null,null,5,null,null,3,null],bassPattern:[0,null,null,null,-7,null,null,null,-5,null,null,null,-7,null,null,null],padPattern:[0,null,-5,null],barProgression:[0,-7,-5,-2],kickPattern:[.75,0,0,0,.45,0,0,0,.75,0,0,0,.45,0,0,0],snarePattern:[0,0,0,.08,0,0,.5,0,0,0,0,.08,0,0,.55,0],hatPattern:[.1,0,.08,0,.1,0,.08,0,.1,0,.08,0,.1,0,.08,0],leadWave:"sine",bassWave:"triangle",padWave:"triangle",padChordIntervals:[0,6,12],leadGain:.06,bassGain:.095,padGain:.085,drumGain:.12,lowpassHz:1800},gentle:{leadPattern:[0,null,5,null,7,null,9,null,12,null,9,null,7,null,5,null],bassPattern:[0,null,null,null,-5,null,null,null,0,null,null,null,-2,null,null,null],padPattern:[0,null,5,null],barProgression:[0,-5,0,-2],kickPattern:[.55,0,0,0,.4,0,0,0,.55,0,0,0,.4,0,0,0],snarePattern:[0,0,0,.06,0,0,.35,0,0,0,0,.06,0,0,.35,0],hatPattern:[.08,0,.06,0,.08,0,.06,0,.08,0,.06,0,.08,0,.06,0],leadWave:"sine",bassWave:"sine",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.055,bassGain:.08,padGain:.085,drumGain:.1,lowpassHz:2e3},sports:{leadPattern:[0,7,null,10,12,10,null,7,0,7,null,10,12,15,12,10],bassPattern:[0,null,0,null,-5,null,-5,null,0,null,0,null,-2,null,-2,null],padPattern:[0,7,5,10],barProgression:[0,-5,0,-2],kickPattern:[1,0,.3,0,.9,0,.3,0,1,0,.3,0,.9,0,.3,0],snarePattern:[0,0,0,0,0,0,.82,0,0,0,0,0,0,0,.82,0],hatPattern:[.22,.14,.22,.14,.22,.14,.22,.14,.22,.14,.22,.14,.22,.14,.22,.14],leadWave:"square",bassWave:"sawtooth",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.08,bassGain:.12,padGain:.055,drumGain:.19,lowpassHz:3100},kitchen:{leadPattern:[0,null,4,null,7,null,9,null,12,null,9,null,7,null,4,null],bassPattern:[0,null,null,0,-5,null,null,-5,0,null,null,0,-2,null,null,-2],padPattern:[0,null,7,null],barProgression:[0,-5,0,-2],kickPattern:[.9,0,.28,0,.72,0,.28,0,.9,0,.28,0,.72,0,.28,0],snarePattern:[0,0,0,0,0,0,.72,0,0,0,0,0,0,0,.72,0],hatPattern:[.18,.08,.2,.08,.18,.08,.2,.08,.18,.08,.2,.08,.18,.08,.2,.08],leadWave:"triangle",bassWave:"triangle",padWave:"sine",padChordIntervals:[0,7,12],leadGain:.07,bassGain:.1,padGain:.055,drumGain:.16,lowpassHz:2700},western:{leadPattern:[0,null,7,null,10,null,7,null,0,null,5,null,7,null,3,null],bassPattern:[0,null,0,null,-5,null,-5,null,-2,null,-2,null,-5,null,-5,null],padPattern:[0,null,-2,null],barProgression:[0,-5,-2,-5],kickPattern:[.85,0,.22,0,.7,0,.22,0,.85,0,.22,0,.7,0,.22,0],snarePattern:[0,0,0,0,0,0,.65,0,0,0,0,0,0,0,.65,0],hatPattern:[.12,0,.1,0,.12,0,.1,0,.12,0,.1,0,.12,0,.1,0],leadWave:"triangle",bassWave:"sine",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.07,bassGain:.1,padGain:.055,drumGain:.14,lowpassHz:2100},sugarCountry:{bars:16,leadPattern:[0,null,7,12,null,10,7,null,5,null,7,10,null,7,3,null],bassPattern:[0,null,0,null,-5,null,-5,null,-2,null,-2,null,-5,null,-5,null],padPattern:[0,null,7,null],barProgression:[0,-5,-2,-5,3,-2,-5,0],kickPattern:[.82,0,.18,0,.68,0,.16,0,.82,0,.18,0,.68,0,.16,0],snarePattern:[0,0,0,0,0,0,.62,0,0,0,0,0,0,0,.66,0],hatPattern:[.1,0,.08,0,.12,0,.08,0,.1,0,.08,0,.12,0,.08,0],leadWave:"triangle",bassWave:"sine",padWave:"triangle",padChordIntervals:[0,7,12],leadGain:.075,bassGain:.095,padGain:.045,drumGain:.13,lowpassHz:2450},strategy:{leadPattern:[0,null,3,null,7,null,12,null,10,null,7,null,5,null,3,null],bassPattern:[0,null,null,null,-5,null,null,null,-2,null,null,null,-5,null,null,null],padPattern:[0,null,-2,null],barProgression:[0,-5,-2,-5],kickPattern:[.72,0,.16,0,.6,0,.16,0,.72,0,.16,0,.6,0,.16,0],snarePattern:[0,0,0,.05,0,0,.48,0,0,0,0,.05,0,0,.48,0],hatPattern:[.1,0,.08,0,.1,0,.08,0,.1,0,.08,0,.1,0,.08,0],leadWave:"triangle",bassWave:"triangle",padWave:"sine",padChordIntervals:[0,7,10],leadGain:.06,bassGain:.1,padGain:.08,drumGain:.13,lowpassHz:2e3}},pt={[Ht]:Ue(je.lobby,{bpm:84,rootMidi:52,masterGain:.12}),[et]:Ue(je.lobby,{bpm:96,rootMidi:50,masterGain:.12})},Je=new Map;function lo(e){return je[e]??je.lobby}function Qe(e){var m,d;const n=Gt(e),t=(m=e.game)==null?void 0:m.state,o=t&&typeof t=="object"&&"stage"in t&&typeof t.stage=="string"?t.stage:void 0,a=tn(n==null?void 0:n.audio,(d=e.room)==null?void 0:d.selectedGameSettings,o);if(!n||!a)return null;const r=`${n.id}:${a.profile}:${a.bpm??""}:${a.rootMidi??""}:${a.masterGain??""}:${a.crossfadeSeconds??""}`,l=Je.get(r);if(l)return{id:r,profile:l};const c=Ue(lo(a.profile),{bpm:a.bpm??100,rootMidi:a.rootMidi??50,masterGain:a.masterGain??.14});return c.crossfadeSeconds=a.crossfadeSeconds,Je.set(r,c),{id:r,profile:c}}function mt(e){return pt[e]??Je.get(e)??pt[et]}function ht(e){var n,t;return(n=e.room)!=null&&n.selectedGameId?((t=Qe(e))==null?void 0:t.id)??et:Ht}function Ve(e){return 440*Math.pow(2,(e-69)/12)}function so(e,n=.18){const t=e.createBuffer(1,Math.max(1,Math.ceil(e.sampleRate*n)),e.sampleRate),o=t.getChannelData(0);for(let a=0;a<o.length;a+=1)o[a]=Math.random()*2-1;return t}function Fe(e,n,t){const o=e.createOscillator(),a=e.createBiquadFilter(),r=e.createStereoPanner(),l=e.createGain(),c=t.attack??.01,m=t.release??.08,d=Math.max(t.time+c,t.time+t.duration-m);o.type=t.wave,o.frequency.setValueAtTime(t.frequency,t.time),a.type="lowpass",a.frequency.setValueAtTime(t.lowpassHz,t.time),r.pan.setValueAtTime(t.pan??0,t.time),l.gain.setValueAtTime(1e-4,t.time),l.gain.linearRampToValueAtTime(t.gain,t.time+c),l.gain.setValueAtTime(t.gain,d),l.gain.exponentialRampToValueAtTime(1e-4,t.time+t.duration),o.connect(a),a.connect(r),r.connect(l),l.connect(n),o.start(t.time),o.stop(t.time+t.duration+.05)}function io(e,n,t,o){const a=e.createOscillator(),r=e.createGain();a.type="sine",a.frequency.setValueAtTime(150,t),a.frequency.exponentialRampToValueAtTime(42,t+.12),r.gain.setValueAtTime(Math.max(.001,o),t),r.gain.exponentialRampToValueAtTime(1e-4,t+.18),a.connect(r),r.connect(n),a.start(t),a.stop(t+.2)}function Be(e,n,t,o){const a=e.createBufferSource(),r=e.createBiquadFilter(),l=e.createStereoPanner(),c=e.createGain();a.buffer=t,r.type="highpass",r.frequency.setValueAtTime(o.highpassHz,o.time),l.pan.setValueAtTime(o.pan??0,o.time),c.gain.setValueAtTime(Math.max(1e-4,o.gain),o.time),c.gain.exponentialRampToValueAtTime(1e-4,o.time+o.duration),a.connect(r),r.connect(l),l.connect(c),c.connect(n),a.start(o.time),a.stop(o.time+o.duration+.02)}async function co(e){const n=e.bars??8,t=4,o=4,a=t*o,r=n*t*o,l=60/e.bpm/o,c=60/e.bpm,m=l*r,d=44100,v=e.legato?3:0,u=new OfflineAudioContext(2,Math.max(1,Math.ceil((m+v)*d)),d),p=u.createGain(),k=u.createBiquadFilter(),y=u.createDynamicsCompressor(),x=so(u);p.gain.value=e.masterGain,k.type="lowpass",k.frequency.value=e.lowpassHz,y.threshold.value=-18,y.knee.value=14,y.ratio.value=3.2,y.attack.value=.01,y.release.value=.18,p.connect(k),k.connect(y),y.connect(u.destination);for(let h=0;h<n;h+=1){const f=e.barProgression[h%e.barProgression.length]??0,C=h>=n/2;for(let T=0;T<e.padPattern.length;T+=1){const A=e.padPattern[T];if(A==null)continue;const j=(h*t+T)*c;for(const G of e.padChordIntervals)Fe(u,p,{time:j,duration:c*(e.legato?4.4:C?2.15:1.9),frequency:Ve(e.rootMidi+f+A+G),wave:e.padWave,gain:e.padGain/Math.max(1,e.padChordIntervals.length)*(C?1.08:1),lowpassHz:Math.max(700,e.lowpassHz-900),pan:(G-6)/16,attack:e.legato?.5:.08,release:e.legato?.8:C?.34:.28})}}for(let h=0;h<r;h+=1){const f=h*l,C=h%a,T=Math.floor(h/a),A=e.barProgression[T%e.barProgression.length]??0,j=T>=n/2,G=T===n-1,N=e.bassPattern[C],R=e.leadPattern[h%e.leadPattern.length],q=e.kickPattern[C]??0,V=e.snarePattern[C]??0,S=e.hatPattern[C]??0;if(N!=null){const z=C===0?1.12:1;Fe(u,p,{time:f,duration:l*(e.legato?7:2.6),frequency:Ve(e.rootMidi-12+A+N),wave:e.bassWave,gain:e.bassGain*z,lowpassHz:Math.max(420,e.lowpassHz-1150),pan:-.08,attack:.01,release:.12})}if(R!=null){const z=!e.legato&&j&&C%8===0?12:0,$=j&&C>=8?1.08:1;Fe(u,p,{time:f,duration:l*(e.legato?5:j&&C>=12?2.3:1.8),frequency:Ve(e.rootMidi+12+A+R+z),wave:e.leadWave,gain:e.leadGain*$,lowpassHz:Math.max(1e3,e.lowpassHz+900),pan:(C+T)%2===0?-.12:.12,attack:e.legato?.035:.008,release:e.legato?.45:.1})}q>0&&io(u,p,f,e.drumGain*q*(j?1.04:1)),V>0&&Be(u,p,x,{time:f,gain:e.drumGain*V*.7*(j?1.05:1),duration:.13,highpassHz:1600,pan:.06}),S>0&&Be(u,p,x,{time:f,gain:e.drumGain*S*.34,duration:.05,highpassHz:4800,pan:-.08}),!e.legato&&G&&C>=12&&C%2===1&&Be(u,p,x,{time:f,gain:e.drumGain*.05,duration:.04,highpassHz:5400,pan:.08})}const b=await u.startRendering();if(!v)return b;const L=Math.ceil(m*d),s=u.createBuffer(2,L,d);for(let h=0;h<2;h++){const f=b.getChannelData(h),C=s.getChannelData(h);C.set(f.subarray(0,L));for(let T=L;T<f.length;T++)C[T-L]+=f[T]}return s}class uo{constructor(n){H(this,"bufferCache",new Map);H(this,"unsubscribe");H(this,"visibilityHandler",()=>{var n,t;if(document.hidden){(n=this.audioContext)==null||n.suspend();return}this.unlocked&&((t=this.audioContext)==null||t.resume(),this.syncTrack())});H(this,"audioContext",null);H(this,"masterGain",null);H(this,"currentSource",null);H(this,"currentTrackGain",null);H(this,"currentTrackId",null);H(this,"desiredTrackId");H(this,"unlocked",!1);H(this,"disposed",!1);H(this,"unlockCleanup",null);this.client=n,Qe(n.getState()),this.desiredTrackId=ht(n.getState()),this.unsubscribe=n.subscribe(t=>{Qe(t),this.desiredTrackId=ht(t),this.syncTrack()}),this.unlockCleanup=this.installUnlockListeners(),document.addEventListener("visibilitychange",this.visibilityHandler)}dispose(){var n,t,o,a;this.disposed=!0,this.unsubscribe(),(n=this.unlockCleanup)==null||n.call(this),this.unlockCleanup=null,document.removeEventListener("visibilitychange",this.visibilityHandler),this.currentTrackGain&&this.audioContext&&(this.currentTrackGain.gain.cancelScheduledValues(this.audioContext.currentTime),this.currentTrackGain.gain.setTargetAtTime(1e-4,this.audioContext.currentTime,.05)),(t=this.currentSource)==null||t.stop(),this.currentSource=null,this.currentTrackGain=null,(o=this.masterGain)==null||o.disconnect(),this.masterGain=null,(a=this.audioContext)==null||a.close(),this.audioContext=null}installUnlockListeners(){const n=()=>{this.unlockAudio()};for(const t of ut)window.addEventListener(t,n,{passive:!0});return()=>{for(const t of ut)window.removeEventListener(t,n)}}async unlockAudio(){var t;if(this.disposed||this.unlocked)return;await this.ensureAudioContext().resume(),this.unlocked=!0,(t=this.unlockCleanup)==null||t.call(this),this.unlockCleanup=null,await this.syncTrack()}ensureAudioContext(){return this.audioContext&&this.masterGain?this.audioContext:(this.audioContext=new AudioContext,no(this.audioContext),this.masterGain=this.audioContext.createGain(),this.masterGain.gain.value=Vt(),this.masterGain.connect(this.audioContext.destination),this.audioContext)}applyVolume(n){if(!this.masterGain||!this.audioContext)return;const t=this.audioContext.currentTime;this.masterGain.gain.cancelScheduledValues(t),this.masterGain.gain.setTargetAtTime(n,t,.02)}async syncTrack(){if(!this.unlocked||this.disposed)return;const n=this.ensureAudioContext();if(document.hidden||this.currentTrackId===this.desiredTrackId&&this.currentSource)return;const t=this.desiredTrackId,o=await this.getTrackBuffer(t);if(this.disposed||!this.unlocked||document.hidden||t!==this.desiredTrackId||this.currentTrackId===t&&this.currentSource)return;const a=n.createGain(),r=n.createBufferSource(),l=n.currentTime+.03,c=this.currentSource,m=this.currentTrackGain,d=Math.min(8,Math.max(.1,mt(t).crossfadeSeconds??.45));r.buffer=o,r.loop=!0,a.gain.setValueAtTime(1e-4,n.currentTime),a.gain.linearRampToValueAtTime(1,l+d),r.connect(a),a.connect(this.masterGain),r.onended=()=>{r.disconnect(),a.disconnect()},r.start(l),m&&(m.gain.cancelScheduledValues(n.currentTime),m.gain.setValueAtTime(Math.max(1e-4,m.gain.value||1e-4),n.currentTime),m.gain.linearRampToValueAtTime(1e-4,l+d)),c&&c.stop(l+d+.05),this.currentSource=r,this.currentTrackGain=a,this.currentTrackId=t}getTrackBuffer(n){const t=this.bufferCache.get(n);if(t)return t;const o=mt(n),a=co(o);return this.bufferCache.set(n,a),a}}const It="open-party-lab.host-music-volume",Ze=.6;let ge=null;function qt(e){return Number.isFinite(e)?Math.max(0,Math.min(1,e)):Ze}function Vt(){if(typeof window>"u"||typeof window.localStorage>"u")return Ze;const e=window.localStorage.getItem(It);return e===null?Ze:qt(Number(e))}function po(e){const n=qt(e);return typeof window<"u"&&typeof window.localStorage<"u"&&window.localStorage.setItem(It,String(n)),ge==null||ge.applyVolume(n),n}function mo(e){if(typeof window>"u"||typeof document>"u")return()=>{};const n=new uo(e);return ge=n,()=>{ge===n&&(ge=null),n.dispose()}}const ho={boot:"BootScene"};function go(e,n){var m;const t=new mn(e,"host-router","host-router");let o=null,a=null,r=null;const l=document.createElement("div");l.dataset.hostGameSurface="",Object.assign(l.style,{position:"fixed",inset:"0",display:"none",overflow:"hidden"}),(m=document.getElementById("app"))==null||m.appendChild(l);const c=n.subscribe(d=>{var x,b,L,s,h;const v=performance.now(),u=Tt(d),p=u.kind==="game"&&!u.game.mountDom?u.game.sceneKey??null:u.kind==="boot"?ho.boot:null,k=u.kind==="game"&&u.game.mountDom?u.game:null,y=p!==o;(k==null?void 0:k.id)!==a&&(r==null||r(),r=null,l.replaceChildren(),a=(k==null?void 0:k.id)??null,k!=null&&k.mountDom&&(r=k.mountDom(l,n))),l.style.display=k?"block":"none";for(const f of e.scene.getScenes(!0))f.scene.key!==p&&e.scene.stop(f.scene.key);p&&!e.scene.isActive(p)&&e.scene.start(p),o=p,e.canvas.style.visibility=p?"visible":"hidden",t.sample({timingsMs:{route:performance.now()-v},counters:{activeScenes:e.scene.getScenes(!0).length,players:((x=d.room)==null?void 0:x.players.length)??0},tags:{roomCode:((b=d.room)==null?void 0:b.code)??null,gameId:((L=d.room)==null?void 0:L.selectedGameId)??null,phase:((s=d.game)==null?void 0:s.phase)??((h=d.room)==null?void 0:h.lifecycle)??null,sceneKey:k?`dom:${k.id}`:p??"shell"},flags:{sceneChanged:y}})});return()=>{t.clear(),c(),r==null||r(),l.remove()}}const fo={connected:!1,room:null,game:null,scoreboard:null,error:null,preferredLanguage:wn(),preferredLobbyScreen:null,sceneOverride:null};function yo(e,n){return!e||e.currentRound?n==="catalog"?"catalog":null:"catalog"}class bo{constructor(n,t=null){H(this,"listeners",new Set);H(this,"socket");H(this,"state",fo);H(this,"roomRequested",!1);H(this,"autoGameApplied",!1);H(this,"listenersBound",!1);H(this,"notifyScheduled",!1);H(this,"serverClock",new nn);H(this,"stopClockSync");H(this,"themeChanged",!1);this.serverUrl=n,this.requestedRoomCode=t,this.socket=pn(n,{path:"/opl/socket.io",autoConnect:!1,timeout:5e3,reconnection:!0,reconnectionAttempts:1/0,reconnectionDelay:500,reconnectionDelayMax:3e3,transports:["websocket","polling"],tryAllTransports:!0})}connect(){if(this.listenersBound){this.socket.connect();return}this.listenersBound=!0,typeof document<"u"&&(document.documentElement.lang=this.state.preferredLanguage),this.socket.on("server:hello",({serverTime:t})=>{this.serverClock.initialize(t)}),this.socket.on("connect",()=>{var t;(t=this.stopClockSync)==null||t.call(this),this.stopClockSync=on(this.serverClock,o=>{this.socket.timeout(3e3).emit("server:time",{},(a,r)=>{a||o(r)})}),this.updateState({connected:!1,error:null}),this.requestHostRoom()}),this.socket.on("disconnect",t=>{var o;(o=this.stopClockSync)==null||o.call(this),this.roomRequested=!1,this.updateState({connected:!1}),t==="io server disconnect"&&this.socket.connect()}),this.socket.on("connect_error",t=>{this.updateState({connected:!1,error:`${O(this.state.preferredLanguage).connectionFailed}: ${t.message}`})}),this.socket.on("room:state",({room:t})=>{var o;if(Me(t.language),this.themeChanged=rt(t.theme)||this.themeChanged,this.updateState({room:t,preferredLanguage:t.language,game:t.currentRound?this.state.game:null,preferredLobbyScreen:yo(t,this.state.preferredLobbyScreen),sceneOverride:t&&!Ge(t)?this.state.sceneOverride:null}),!this.autoGameApplied&&!t.selectedGameId&&typeof window<"u"){const a=(o=new URLSearchParams(window.location.search).get("game"))==null?void 0:o.trim();a&&t.availableGames.some(r=>r.id===a)&&(this.autoGameApplied=!0,this.selectGame(a))}}),this.socket.on("game:state",({game:t})=>{this.updateState({game:t})}),this.socket.on("game:patch",t=>{const o=vo(this.state.game,t);o&&this.updateState({game:o})}),this.socket.on("scoreboard:state",t=>{this.updateState({scoreboard:t})}),this.socket.on("room:error",({message:t})=>{this.updateState({error:t})}),this.socket.on("room:closed",({message:t})=>{this.requestedRoomCode=null,this.autoGameApplied=!1,this.updateState({room:null,game:null,scoreboard:null,error:t}),this.socket.connected&&setTimeout(()=>this.requestHostRoom(),600)});const n=()=>{document.visibilityState==="visible"&&!this.socket.connected&&this.socket.connect()};window.addEventListener("online",n),document.addEventListener("visibilitychange",n),this.socket.connect()}subscribe(n){return this.listeners.add(n),n(this.state),()=>this.listeners.delete(n)}getState(){return this.state}consumeThemeChange(){const n=this.themeChanged;return this.themeChanged=!1,n}setTheme(n){var o;const t=(o=this.state.room)==null?void 0:o.code;t&&this.socket.emit("room:set-theme",{roomCode:t,theme:n},a=>{if(!a.ok){this.updateState({error:a.error});return}rt(a.data.room.theme),this.themeChanged=!0,this.updateState({room:a.data.room,error:null})})}selectGame(n){var o;const t=(o=this.state.room)==null?void 0:o.code;t&&(this.updateState({sceneOverride:null,preferredLobbyScreen:"catalog",error:null}),this.socket.emit("game:select",{roomCode:t,gameId:n}))}sendGameHostAction(n,t){var a;const o=(a=this.state.room)==null?void 0:a.code;o&&this.socket.emit("game:host-action",{roomCode:o,gameId:n,action:t})}setLanguage(n){var o;Me(n),this.updateState({preferredLanguage:n});const t=(o=this.state.room)==null?void 0:o.code;t&&this.socket.emit("room:set-language",{roomCode:t,language:n},a=>{if(!a.ok){this.updateState({error:a.error});return}Me(a.data.room.language),this.updateState({room:a.data.room,preferredLanguage:a.data.room.language,error:null})})}resolveHostControl(n,t){var a;const o=(a=this.state.room)==null?void 0:a.code;o&&this.socket.emit("host-control:resolve",{roomCode:o,playerId:n,grant:t},r=>{if(!r.ok){this.updateState({error:r.error});return}this.updateState({room:r.data.room,error:null})})}reclaimHostControl(){var t;const n=(t=this.state.room)==null?void 0:t.code;n&&this.socket.emit("host-control:release",{roomCode:n},o=>{if(!o.ok){this.updateState({error:o.error});return}this.updateState({room:o.data.room,error:null})})}getServerTime(){return this.serverClock.now()}async extendRoomLifetime(){var o,a;const n=(o=this.state.room)==null?void 0:o.code,t=O(((a=this.state.room)==null?void 0:a.language)??this.state.preferredLanguage);return!n||!this.socket.connected?t.tryAgainOffline:new Promise(r=>{this.socket.timeout(8e3).emit("room:extend-lifetime",{roomCode:n},(l,c)=>{if(l){r(t.tryAgainTimeout);return}if(!c.ok){r(c.error);return}this.updateState({room:c.data.room,error:null}),r(null)})})}kickPlayer(n){var o;const t=(o=this.state.room)==null?void 0:o.code;t&&this.socket.emit("player:kick",{roomCode:t,playerId:n},a=>{if(!a.ok){this.updateState({error:a.error});return}this.updateState({room:a.data.room,error:null})})}startRound(){const n=this.state.room,t=n==null?void 0:n.code;if(!t)return;const o=this.getSelectedGame();if((o==null?void 0:o.roundCompletionMode)==="wait_for_ready"){this.updateState({sceneOverride:null});return}this.updateState({sceneOverride:null}),this.socket.emit("round:start",{roomCode:t})}async savePerfLog(n){try{const t=await fetch(new URL("/debug/perf-log",this.serverUrl),{method:"POST",headers:{"content-type":"application/json; charset=utf-8"},body:JSON.stringify(n)}),o=await t.json();return t.ok?{ok:!0,file:o.file}:{ok:!1,error:o.error??`HTTP ${t.status}`}}catch(t){return{ok:!1,error:t instanceof Error?t.message:"Unbekannter Fehler"}}}returnToGameSelection(){const n=this.state.room;if(!n)return;const t=(o=n)=>{this.socket.emit("game:select",{roomCode:o.code,gameId:null}),this.updateState({room:{...o,selectedGameId:null,currentRound:null},game:null,sceneOverride:"catalog",preferredLobbyScreen:"catalog",error:null})};if(n.currentRound&&n.currentRound.phase!=="finished"){this.socket.emit("round:abort",{roomCode:n.code},o=>{if(!o.ok){this.updateState({error:o.error});return}t(o.data.room)});return}t()}updateState(n){this.state={...this.state,...n},n.preferredLanguage&&typeof document<"u"&&(document.documentElement.lang=n.preferredLanguage),this.scheduleNotifyListeners()}scheduleNotifyListeners(){if(this.notifyScheduled)return;this.notifyScheduled=!0;const n=()=>{this.notifyScheduled=!1;for(const t of this.listeners)t(this.state)};if(typeof window<"u"&&typeof window.requestAnimationFrame=="function"){window.requestAnimationFrame(n);return}setTimeout(n,0)}requestHostRoom(){var o;if(this.roomRequested)return;this.roomRequested=!0;const n=this.socket.id,t=((o=this.state.room)==null?void 0:o.code)??this.requestedRoomCode??void 0;this.socket.timeout(8e3).emit("room:create",{hostName:"PartyBox",language:this.state.preferredLanguage,roomCode:t},(a,r)=>{if(this.socket.id===n){if(this.roomRequested=!1,a){this.socket.connected&&setTimeout(()=>this.requestHostRoom(),2e3);return}if(!r.ok){if(this.requestedRoomCode&&!this.state.room){this.requestedRoomCode=null,setTimeout(()=>this.requestHostRoom(),100);return}this.updateState({error:r.error});return}if(Me(r.data.room.language),typeof window<"u"){const l=new URLSearchParams(window.location.search);l.set("room",r.data.room.code);const c=window.location.pathname.startsWith("/opl")?"/opl/host":"/host";window.history.replaceState(null,"",`${c}?${l.toString()}`)}this.updateState({connected:!0,room:r.data.room,preferredLanguage:r.data.room.language,error:null})}})}getSelectedGame(){const n=this.state.room;if(n!=null&&n.selectedGameId)return n.availableGames.find(t=>t.id===n.selectedGameId)}}function vo(e,n){var a;if(!e||n.replace||n.gameId!==e.gameId||n.roundNumber!==e.roundNumber||n.phase!==e.phase)return null;const t=(a=Et[n.gameId])==null?void 0:a.applyHostPatch;if(!t)return null;const o=t(e.state,n.patch);return o==null?null:{...e,updatedAt:n.updatedAt,message:n.message,state:o}}function xo(e){return!e.room}function ko(e){const n=document.createElement("aside");ye(n),_(n,{position:"fixed",top:w.offset.edge,left:w.offset.edge,zIndex:w.zIndex.join,maxWidth:"min(320px, calc(100vw - 24px))",pointerEvents:"auto",display:"grid",gap:"10px"});let t=!1;const o=document.createElement("button");o.type="button",o.title="Handy-Controller anzeigen",o.setAttribute("aria-label","Handy-Controller anzeigen"),o.innerHTML=`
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
  `,_(o,{display:"none",justifySelf:"start",width:"44px",height:"44px",padding:"0",border:w.border.subtle,borderRadius:w.radius.pill,background:"var(--surface)",boxShadow:w.shadow.dock,color:"var(--accent-strong)",fontFamily:"var(--font-display)",fontSize:"16px",cursor:"pointer",placeItems:"center",touchAction:"manipulation"}),n.appendChild(o);const a=Le("paper");n.appendChild(a);const r=document.createElement("div");r.style.display="flex",r.style.alignItems="center",r.style.justifyContent="space-between",r.style.gap="12px",a.appendChild(r);const l=document.createElement("strong");l.textContent="Handy-Controller",l.style.fontSize="20px",r.appendChild(l);const c=de("Verstecken");c.style.background="var(--surface-muted)",r.appendChild(c);const m=document.createElement("p");m.style.margin="0",m.style.fontSize="14px",m.style.lineHeight="1.4",a.appendChild(m);const d=De("paper");d.style.fontSize="34px",d.style.fontWeight="900",d.style.letterSpacing="0.18em",d.style.textAlign="center",d.style.padding="8px 10px",a.appendChild(d);const v=document.createElement("canvas");v.style.width="100%",v.style.height="auto",v.style.borderRadius=w.radius.section,v.style.background=Ce.light.color.surfaceRaised,v.style.border=w.border.subtle,v.style.padding="10px",a.appendChild(v);const u=document.createElement("a");u.target="_blank",u.rel="noreferrer",u.style.fontSize="12px",u.style.lineHeight="1.4",u.style.color="var(--accent-strong)",u.style.wordBreak="break-all",a.appendChild(u);const p=document.createElement("small");p.textContent="Am Handy immer den angezeigten Controller-Link oder QR-Code verwenden.",p.style.color="var(--muted)",p.style.lineHeight="1.4",a.appendChild(p);function k(x){n.style.display=x?"grid":"none",n.style.pointerEvents=x?"auto":"none",n.style.left=t?"":w.offset.edge,n.style.right=t?w.offset.edge:"",n.style.justifyItems=t?"end":"stretch",o.style.display=x&&t?"grid":"none",a.style.display=x&&!t?"grid":"none"}o.addEventListener("click",()=>{t=!1,k(!0)}),c.addEventListener("click",()=>{t=!0,k(!0)}),document.body.appendChild(n);const y=e.subscribe(x=>{const b=x.room,L=xo(x),s=O((b==null?void 0:b.language)??x.preferredLanguage);if(o.title=s.showPhoneController,o.setAttribute("aria-label",s.showPhoneController),l.textContent=s.phoneController,c.textContent=s.hide,p.textContent=s.hostPageHint,k(L),!b){m.textContent=x.connected?s.hostCreatingRoom:s.hostConnecting,d.textContent="----",v.style.display="none",u.style.display="none",p.style.display="none",u.textContent="",u.removeAttribute("href");const h=v.getContext("2d");h==null||h.clearRect(0,0,v.width,v.height);return}d.style.display=ro(x).roomCode?"block":"none",L&&(m.textContent=s.scanQr,d.textContent=b.code,v.style.display="block",u.style.display="block",p.style.display="block",u.textContent=b.joinUrl,u.href=b.joinUrl,Xe.toCanvas(v,b.joinUrl,{margin:1,width:176,color:{dark:Ce.light.color.text,light:Ce.light.color.surfaceRaised}}))});return()=>{y(),n.remove()}}function wo(e){const n=document.createElement("div");_(n,{position:"fixed",top:w.offset.edge,left:"50%",transform:"translateX(-50%)",zIndex:w.zIndex.controls,display:"none",width:"min(460px, calc(100vw - 32px))",pointerEvents:"auto"});const t=Le("paper");t.style.gap="10px",n.appendChild(t);const o=document.createElement("strong");o.style.fontFamily="var(--font-display)",o.style.fontSize="20px",t.appendChild(o);const a=document.createElement("p");a.style.margin="0",a.style.fontSize="15px",a.style.lineHeight="1.4",t.appendChild(a);const r=document.createElement("small");r.style.color="var(--muted)",r.style.lineHeight="1.4",t.appendChild(r);const l=document.createElement("div");l.style.display="flex",l.style.gap="8px",l.style.flexWrap="wrap",t.appendChild(l);const c=de("","accent"),m=de("","neutral");l.append(c,m);let d=null;c.addEventListener("click",()=>{d&&e.resolveHostControl(d,!0)}),m.addEventListener("click",()=>{d&&e.resolveHostControl(d,!1)}),document.body.appendChild(n);const v=e.subscribe(u=>{var x,b,L;const p=O(((x=u.room)==null?void 0:x.language)??u.preferredLanguage),k=((b=u.room)==null?void 0:b.hostControl.pendingRequest)??null,y=((L=u.room)==null?void 0:L.pausedBy)??null;if(d=(k==null?void 0:k.playerId)??null,k){n.style.display="block",l.style.display="flex",o.textContent=p.hostControlRequestTitle,a.textContent=p.hostControlRequestBody(k.playerName),r.textContent=p.hostControlRequestHint,c.textContent=p.hostControlAllow,m.textContent=p.hostControlDeny;return}if(y){n.style.display="block",l.style.display="none",o.textContent=p.roundPausedTitle,a.textContent=y.playerName?p.roundPausedByPlayer(y.playerName):p.roundPausedByScreen,r.textContent=p.roundPausedHint;return}n.style.display="none"});return()=>{v(),n.remove()}}function So(e){const n=document.createElement("aside");n.className="opl-room-expiry",n.setAttribute("aria-live","polite"),ye(n),_(n,{position:"fixed",top:"18px",left:"50%",transform:"translateX(-50%)",zIndex:w.zIndex.controls,width:"min(480px, calc(100vw - 36px))"});const t=Le("paper"),o=document.createElement("strong"),a=document.createElement("div"),r=document.createElement("div");r.setAttribute("role","status"),r.style.color="var(--danger)";const l=de("","accent");t.append(o,a,r,l),n.append(t),document.body.append(n);let c=!1,m=null,d=0,v,u=!1;const p=()=>{var f,C,T,A;const x=e.getState();v!==((f=x.room)==null?void 0:f.code)&&(v=(C=x.room)==null?void 0:C.code,m=null,d=0);const b=O(((T=x.room)==null?void 0:T.language)??x.preferredLanguage),L=(((A=x.room)==null?void 0:A.expiresAt)??0)-e.getServerTime(),s=Date.now()<d;n.hidden=!x.room||x.room.expiresAt===null||!s&&!c&&(L<=0||L>xn),o.textContent=s?b.roomExpiryExtended:b.roomExpiryTitle;const h=Math.max(0,Math.ceil(L/1e3));a.textContent=b.roomExpiryCountdown(`${Math.floor(h/60)}:${String(h%60).padStart(2,"0")}`),a.hidden=s,l.hidden=s,l.disabled=c||!x.connected,l.textContent=c?b.roomExpiryExtending:b.roomExpiryExtend,r.textContent=m??(x.connected?"":b.connectionMissing),r.hidden=!r.textContent};l.addEventListener("click",async()=>{var L;if(c)return;c=!0,m=null,p();const x=v,b=await e.extendRoomLifetime();u||(c=!1,x===((L=e.getState().room)==null?void 0:L.code)&&(m=b,b||(d=Date.now()+5e3)),p())});const k=e.subscribe(p),y=window.setInterval(p,1e3);return()=>{u=!0,k(),window.clearInterval(y),n.remove()}}const Ft="open-party-lab.host-fps",we="open-party-lab.host-controls-open",Co=[30,60];function He(){return typeof window<"u"&&typeof window.localStorage<"u"}function Lo(e,n){if(!He())return n;const t=Number(window.localStorage.getItem(e));return Number.isFinite(t)?t:n}function Eo(e,n){He()&&window.localStorage.setItem(e,String(n))}function To(e,n){if(!He())return n;const t=window.localStorage.getItem(e);return t===null?n:t==="1"}function Ae(e,n){He()&&window.localStorage.setItem(e,n?"1":"0")}function Po(e){return e>=60?60:30}function Bt(){return Po(Lo(Ft,30))}function Nt(e){return e===60?{fpsLimit:0,targetFps:60,hasFpsLimit:!1,limitRateMs:0,targetDeltaMs:1e3/60,smoothStep:!0}:{fpsLimit:30,targetFps:30,hasFpsLimit:!0,limitRateMs:1e3/30,targetDeltaMs:1e3/30,smoothStep:!1}}function Ro(e){const n=Nt(e);return{target:n.targetFps,limit:n.fpsLimit,min:20,smoothStep:n.smoothStep,forceSetTimeOut:!1}}function Ye(e,n){var a,r,l;const t=Nt(n),o=e.loop;o.fpsLimit=t.fpsLimit,o.targetFps=t.targetFps,o.hasFpsLimit=t.hasFpsLimit,o._limitRate=t.limitRateMs,o._target=t.targetDeltaMs,o.smoothStep=t.smoothStep,(a=o.resetDelta)==null||a.call(o),o.running&&((r=o.sleep)==null||r.call(o),(l=o.wake)==null||l.call(o,!0))}function zo(e,n){let t=!1,o=To(we,!1),a=Bt(),r=n.getState();const l=document.createElement("aside");ye(l),_(l,{position:"fixed",right:w.offset.edge,bottom:w.offset.dockBottom,zIndex:w.zIndex.controls,pointerEvents:"none",display:"flex",flexDirection:"column",alignItems:"flex-end",gap:"12px"});const m=vt("Host-Steuerung",`
    <svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">
      <path d="M9.7 4.2 12 2.9l2.3 1.3.7 2.1 2.2.5 1.3 2.3-1.5 1.7.1 2.4 1.4 1.8-1.3 2.3-2.2.5-.7 2.1L12 21.1l-2.3-1.3-.7-2.1-2.2-.5-1.3-2.3 1.4-1.8.1-2.4-1.5-1.7 1.3-2.3 2.2-.5.7-2.1Z" />
      <circle cx="12" cy="12" r="3.35" />
      <path d="M12 8.65v1.2M15.35 12h-1.2M12 15.35v-1.2M8.65 12h1.2" opacity="0.78" />
    </svg>
  `);m.style.pointerEvents="auto",l.appendChild(m);const d=Le("dark");_(d,{pointerEvents:"auto",display:o?"grid":"none",width:"min(396px, calc(100vw - 24px))",maxHeight:"calc(100vh - 32px)",overflowY:"auto"}),l.insertBefore(d,m);const v=document.createElement("div");v.style.display="flex",v.style.alignItems="start",v.style.justifyContent="space-between",v.style.gap="12px",d.appendChild(v);const u=document.createElement("div");u.style.display="grid",u.style.gap="4px",v.appendChild(u);const p=document.createElement("strong");p.textContent="Host-Steuerung",p.style.fontFamily=E.titleFont,p.style.fontSize="20px",p.style.letterSpacing="0.02em",u.appendChild(p);const k=document.createElement("div");k.style.fontSize="12px",k.style.color="var(--muted)",k.textContent="FPS, Spieler und Schnellzugriff",u.appendChild(k);const y=de("Schliessen");v.appendChild(y);const x=document.createElement("div");x.style.display="grid",x.style.gridTemplateColumns="1fr auto",x.style.gap="10px",d.appendChild(x);const b=De("dark");b.style.padding="10px 12px",b.style.fontFamily=E.monoFont,b.style.fontSize="26px",b.style.fontWeight="800",b.style.letterSpacing="0.14em",b.style.textAlign="center",b.style.display="flex",b.style.alignItems="center",b.style.justifyContent="space-between",b.style.gap="12px",b.style.gridColumn="1 / -1",x.appendChild(b);const L=document.createElement("span");L.style.minWidth="0",L.style.overflowWrap="anywhere",b.appendChild(L);const s=document.createElement("img");s.width=132,s.height=132,_(s,{display:"none",flexShrink:"0",background:"#ffffff"}),b.appendChild(s);let h=null;const f=De("dark");f.style.display="grid",f.style.alignContent="center",f.style.justifyItems="end",f.style.padding="10px 12px",f.style.fontSize="12px",f.style.color="var(--muted)",f.style.textAlign="right",f.style.whiteSpace="pre-line",f.style.gridColumn="1 / -1",x.appendChild(f);const C=de("","neutral");d.appendChild(C),C.addEventListener("click",()=>{n.returnToGameSelection(),o=!1,Ae(we,!1),se()});const T=document.createElement("section");T.style.display="grid",T.style.gap="8px",d.appendChild(T);const A=document.createElement("div");A.textContent="FPS",A.style.fontSize="12px",A.style.letterSpacing="0.12em",A.style.textTransform="uppercase",A.style.color="var(--muted)",T.appendChild(A);const j=document.createElement("div");j.style.display="grid",j.style.gridTemplateColumns="repeat(2, minmax(0, 1fr))",j.style.gap="8px",T.appendChild(j);const G=new Map;for(const g of Co){const i=document.createElement("button");i.type="button",i.textContent=`${g}`,i.style.padding="14px 12px",i.style.borderRadius="16px",i.style.border=w.border.subtle,i.style.background=E.panelMuted,i.style.color=E.text,i.style.fontFamily=E.titleFont,i.style.fontSize="18px",i.style.fontWeight="800",i.style.letterSpacing="0.06em",i.style.cursor="pointer",i.style.minHeight="52px",j.appendChild(i),G.set(g,i),i.addEventListener("click",()=>{a!==g&&(a=g,Eo(Ft,g),Ye(e,g),se())})}const N=document.createElement("section");N.style.display="grid",N.style.gap="8px",d.appendChild(N);const R=document.createElement("div");R.style.display="flex",R.style.alignItems="baseline",R.style.justifyContent="space-between",R.style.gap="12px",N.appendChild(R);const q=document.createElement("div");q.style.fontSize="12px",q.style.letterSpacing="0.12em",q.style.textTransform="uppercase",q.style.color="var(--muted)",R.appendChild(q);const V=document.createElement("output");V.style.fontFamily=E.monoFont,V.style.fontSize="16px",V.style.color=E.text,R.appendChild(V);const S=document.createElement("input");S.type="range",S.min="0",S.max="100",S.step="5",S.value=String(Math.round(Vt()*100)),S.style.width="100%",S.style.minHeight="40px",S.style.accentColor=E.accent,S.style.cursor="pointer",N.appendChild(S);function z(){const g=Number(S.value);V.textContent=g===0?"—":`${g}%`}S.addEventListener("input",()=>{po(Number(S.value)/100),z()}),z();const $=document.createElement("section");$.style.display="grid",$.style.gap="8px",d.appendChild($);const D=document.createElement("div");D.style.display="flex",D.style.alignItems="baseline",D.style.justifyContent="space-between",D.style.gap="12px",$.appendChild(D);const U=document.createElement("div");U.style.fontSize="12px",U.style.letterSpacing="0.12em",U.style.textTransform="uppercase",U.style.color="var(--muted)",D.appendChild(U);const J=document.createElement("output");J.style.fontFamily=E.monoFont,J.style.fontSize="16px",J.style.color=E.text,D.appendChild(J);const F=document.createElement("input");F.type="range",F.min="0",F.max="100",F.step="5",F.value=String(Math.round(jt()*100)),F.style.width="100%",F.style.minHeight="40px",F.style.accentColor=E.accent,F.style.cursor="pointer",$.appendChild(F);const ee=()=>{const g=Number(F.value);J.textContent=g===0?"—":`${g}%`};F.addEventListener("input",()=>{ao(Number(F.value)/100),ee()}),ee();const te=document.createElement("section");te.style.display="grid",te.style.gap="8px",d.appendChild(te);const X=document.createElement("div");X.style.fontSize="12px",X.style.letterSpacing="0.12em",X.style.textTransform="uppercase",X.style.color="var(--muted)",te.appendChild(X);const be=document.createElement("div");be.style.display="grid",be.style.gridTemplateColumns="repeat(2, minmax(0, 1fr))",be.style.gap="8px",te.appendChild(be);const tt=new Map;for(const g of cn){const i=document.createElement("button");i.type="button",i.style.padding="13px 12px",i.style.borderRadius="14px",i.style.border=w.border.subtle,i.style.background=E.panelMuted,i.style.color=E.text,i.style.fontFamily=E.titleFont,i.style.fontSize="16px",i.style.fontWeight="800",i.style.cursor="pointer",i.style.minHeight="48px",be.appendChild(i),tt.set(g,i),i.addEventListener("click",()=>n.setTheme(g))}const ve=document.createElement("section");ve.style.display="grid",ve.style.gap="8px",d.appendChild(ve);const ce=document.createElement("div");ce.style.fontSize="12px",ce.style.letterSpacing="0.12em",ce.style.textTransform="uppercase",ce.style.color="var(--muted)",ve.appendChild(ce);const xe=document.createElement("div");xe.style.display="grid",xe.style.gridTemplateColumns="repeat(2, minmax(0, 1fr))",xe.style.gap="8px",ve.appendChild(xe);const nt=new Map;for(const g of an){const i=document.createElement("button");i.type="button",i.textContent=rn[g],i.style.padding="13px 12px",i.style.borderRadius="14px",i.style.border=w.border.subtle,i.style.background=E.panelMuted,i.style.color=E.text,i.style.fontFamily=E.titleFont,i.style.fontSize="16px",i.style.fontWeight="800",i.style.cursor="pointer",i.style.minHeight="48px",xe.appendChild(i),nt.set(g,i),i.addEventListener("click",()=>{n.setLanguage(g)})}const ae=document.createElement("section");ae.style.display="none",ae.style.gap="8px",d.appendChild(ae);const ue=document.createElement("div");ue.style.fontSize="12px",ue.style.letterSpacing="0.12em",ue.style.textTransform="uppercase",ue.style.color="var(--muted)",ae.appendChild(ue);const Ee=document.createElement("div");Ee.style.fontSize="14px",Ee.style.lineHeight="1.4",ae.appendChild(Ee);const Ie=de("","danger");Ie.addEventListener("click",()=>n.reclaimHostControl()),ae.appendChild(Ie);const pe=document.createElement("section");pe.style.display="grid",pe.style.gap="8px",d.appendChild(pe);const re=document.createElement("div");re.style.display="flex",re.style.alignItems="center",re.style.justifyContent="space-between",re.style.gap="12px",pe.appendChild(re);const le=document.createElement("div");le.textContent="Spieler",le.style.fontSize="12px",le.style.letterSpacing="0.12em",le.style.textTransform="uppercase",le.style.color="var(--muted)",re.appendChild(le);const Te=document.createElement("div");Te.style.fontSize="12px",Te.style.color="var(--muted)",re.appendChild(Te);const me=document.createElement("div");me.style.display="grid",me.style.gap="8px",pe.appendChild(me);const ke=document.createElement("div");ke.style.fontSize="12px",ke.style.color="var(--muted)",ke.style.lineHeight="1.4",pe.appendChild(ke);function Ot(g){d.style.display=o?"grid":"none",xt(m,{active:o,label:g});const i=document.documentElement.getAttribute($e)==="on";m.style.display=i?"none":"grid"}function Pe(){var g;return((g=r.room)==null?void 0:g.language)??r.preferredLanguage}function Dt(g){var K;const i=((K=r.room)==null?void 0:K.hostControl.holderName)??null;ae.style.display=i?"grid":"none",i&&(ue.textContent=g.hostControlDelegatedTitle,Ee.textContent=g.hostControlDelegatedBody(i),Ie.textContent=g.hostControlReclaim)}function Kt(){var ne;const g=O(Pe()),i=r.room,K=(i==null?void 0:i.selectedGameId)??null,Z=K?((ne=i==null?void 0:i.availableGames.find(Y=>Y.id===K))==null?void 0:ne.displayName)??g.noGame:g.noGame,I=((i==null?void 0:i.players)??[]).filter(Y=>Y.connected).length,M=(i==null?void 0:i.players.length)??0,W=St(i)??"lobby";L.textContent=`${g.roomCode}
${(i==null?void 0:i.code)??"----"}`,s.alt=g.scanQr;const Q=(i==null?void 0:i.joinUrl)??null;Q!==h&&(h=Q,s.style.display="none",s.removeAttribute("src"),Q&&Xe.toDataURL(Q,{width:264,margin:4,errorCorrectionLevel:"M",color:{dark:"#000000",light:"#ffffff"}}).then(Y=>{t||h!==Q||(s.src=Y,s.style.display="block")}).catch(()=>{!t&&h===Q&&(h=null)})),b.style.whiteSpace="pre-line",b.style.fontSize="20px",C.textContent=`${g.backToMenu} (G)`,C.disabled=!i,b.style.opacity=i?"1":"0.65",f.textContent=i?`${Z}
${I}/${M} ${g.players.toLowerCase()} | ${g.lifecycle(W)}`:r.connected?`${g.connected}
${g.waitingForRoom}`:`${g.offline}
${g.connectionMissing}`}function Wt(){const g=O(Pe()),i=r.room,K=(i==null?void 0:i.players)??[],Z=K.filter(M=>M.connected).length,I=Ct(i);if(Te.textContent=`${Z}/${K.length}`,me.replaceChildren(),ke.textContent=I?g.moderationAllowed:g.moderationLocked,K.length===0){const M=document.createElement("div");M.textContent=i?g.noPlayersConnected:g.roomListPending,M.style.padding="12px",M.style.borderRadius=w.radius.control,M.style.background=E.panelMuted,M.style.border=w.border.subtle,M.style.color=E.muted,M.style.fontSize="13px",M.style.lineHeight="1.4",me.appendChild(M);return}for(const M of K){const W=document.createElement("div");W.style.display="grid",W.style.gridTemplateColumns="minmax(0, 1fr) auto",W.style.gap="10px",W.style.alignItems="center",W.style.padding="10px 12px",W.style.borderRadius=w.radius.control,W.style.background=E.panelMuted,W.style.border=w.border.subtle;const Q=document.createElement("div");Q.style.display="grid",Q.style.gap="4px",W.appendChild(Q);const ne=document.createElement("div");ne.textContent=M.name,ne.style.fontSize="16px",ne.style.fontWeight="700",ne.style.lineHeight="1.2",Q.appendChild(ne);const Y=document.createElement("div");Y.textContent=`${M.connected?"online":M.presence} | ${M.isReady?g.ready:g.notReady}`,Y.style.fontSize="12px",Y.style.color=E.muted,Q.appendChild(Y);const B=document.createElement("button");B.type="button",B.textContent=g.kick,B.title=g.kickPlayer(M.name),B.style.padding="10px 12px",B.style.borderRadius="12px",B.style.border=w.border.subtle,B.style.background=bt.color.dangerSoft,B.style.color=E.danger,B.style.fontFamily=E.bodyFont,B.style.fontSize="13px",B.style.fontWeight="700",B.style.cursor=I?"pointer":"not-allowed",B.style.minWidth="96px",B.style.minHeight="40px",B.disabled=!I,B.style.opacity=I?"1":"0.52",W.appendChild(B),B.addEventListener("click",()=>{I&&n.kickPlayer(M.id)}),me.appendChild(W)}}function se(){var K;const g=O(Pe());Ot(g.hostControlsTitle),p.textContent=g.hostControlsTitle,k.textContent=g.hostControlsSubtitle,y.textContent=g.close,A.textContent=g.fpsLabel,ce.textContent=g.languageLabel,X.textContent=g.themeLabel,q.textContent=g.musicVolumeLabel,S.setAttribute("aria-label",g.musicVolumeLabel),U.textContent=g.soundEffectsVolumeLabel,F.setAttribute("aria-label",g.soundEffectsVolumeLabel);for(const[Z,I]of tt){const M=(((K=r.room)==null?void 0:K.theme)??"light")===Z;I.textContent=Z==="dark"?g.themeDark:g.themeLight,I.style.background=M?E.accent:E.panelMuted,I.style.borderColor=M?E.accentStrong:E.line,I.style.color=M?E.onAccent:E.text}le.textContent=g.players,Dt(g),Kt(),Wt();for(const[Z,I]of G){const M=Z===a;I.style.background=M?E.accent:E.panelMuted,I.style.borderColor=M?E.accentStrong:E.line,I.style.boxShadow=M?w.focusRing:"none",I.style.color=M?E.onAccent:E.text}const i=Pe();for(const[Z,I]of nt){const M=Z===i;I.style.background=M?E.accent:E.panelMuted,I.style.borderColor=M?E.accentStrong:E.line,I.style.boxShadow=M?w.focusRing:"none",I.style.color=M?E.onAccent:E.text}}m.addEventListener("click",()=>{o=!o,Ae(we,o),se()});const ot=()=>{o=!o,Ae(we,o),se()};window.addEventListener(Ke,ot),y.addEventListener("click",()=>{o=!1,Ae(we,o),se()}),document.body.appendChild(l),Ye(e,a);const _t=n.subscribe(g=>{r=g,!t&&se()});return se(),()=>{t=!0,_t(),window.removeEventListener(Ke,ot),l.remove()}}function Mo(){return window.location.origin}function Ao(e=null){oo();const n=Mo(),t=new bo(n,e),o=Bt(),a=Ro(o),r=new oe.Game({type:oe.CANVAS,parent:"app",width:1280,height:720,backgroundColor:E.background,fps:a,scale:{mode:oe.Scale.RESIZE,autoCenter:oe.Scale.CENTER_BOTH,autoRound:!0},scene:[un,...ln]});return Ye(r,o),r.registry.set("hostClient",t),r.registry.set(sn,bt),t.subscribe(()=>{t.consumeThemeChange()&&(r.scene.getScenes(!0).forEach(l=>l.scene.restart()),r.canvas.style.background=E.background)}),go(r,t),Jn(t),ko(t),vn(r,t),zo(r,t),wo(t),So(t),Xn(t),eo(),to(t),mo(t),t.connect(),r}var gt;const $o=((gt=new URLSearchParams(window.location.search).get("room"))==null?void 0:gt.trim().toUpperCase())||null;Ao($o);
