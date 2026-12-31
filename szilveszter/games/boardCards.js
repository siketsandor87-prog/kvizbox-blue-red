const { datasets, shuffleArray } = require('../datasets');

function soundEv(events, sound, delayMs = 0) {
  events.push({ name: 'sound_event', data: delayMs ? { sound, delayMs } : { sound } });
}

// ============================================================================
// 6. MONOPOLY – SZILVESZTERI GYORSÍTOTT KIADÁS
// ============================================================================
const TOKEN_ICONS = ['🎩', '🚗', '🐶', '⛵', '🥂', '🐷'];

const MONOPOLY_CHOICE_CARDS = [
  {
    id: 'casino_night',
    deckName: 'SZILVESZTERI KASZINÓ',
    text: 'Pezsgős pókerasztalhoz hívtak! Biztosra mész, vagy felteszed a tétet?',
    optA: { label: '💼 Biztos osztalék', desc: '+15.000 Ft készpénz', effect: 'MONEY', amount: 15000 },
    optB: { label: '🎰 All-in (50/50)', desc: '50%: +45.000 Ft | 50%: -12.000 Ft', effect: 'GAMBLE', win: 45000, lose: 12000 }
  },
  {
    id: 'express_upgrade',
    deckName: 'ÉPÍTÉSI ENGEDÉLY',
    text: 'Az önkormányzat szilveszteri gyorsítást hirdetett!',
    optA: { label: '🏗️ Ingyen +1 Ház', desc: '1 random telkedre ingyen ház (vagy +15k)', effect: 'FREE_HOUSE', fallback: 15000 },
    optB: { label: '💰 Tőkeinjekció', desc: '+22.000 Ft azonnal', effect: 'MONEY', amount: 22000 }
  },
  {
    id: 'party_tax_or_vip',
    deckName: 'VIP MEGHÍVÓ',
    text: 'Te vagy az est házigazdája! Mit kérsz a többiektől?',
    optA: { label: '🥂 Bulipénz mindenkitől', desc: 'Minden játékos ad +6.000 Ft-ot', effect: 'COLLECT_ALL', amount: 6000 },
    optB: { label: '🎟️ VIP Szabadulókártya', desc: 'Ingyen Kijózanító kártya + 10.000 Ft', effect: 'VIP_JAIL', amount: 10000 }
  },
  {
    id: 'taxi_ride',
    deckName: 'ÉJFÉLI TAXI',
    text: 'Ingyen limuzin vár a sarkon! Hova viteted magad?',
    optA: { label: '🏁 Irány a START!', desc: 'Azonnali +20.000 Ft START bónusz', effect: 'GOTO_START' },
    optB: { label: '🅿️ Parkoló Kassza!', desc: 'Rálépsz a Parkolóra és viszed a kasszát!', effect: 'GOTO_PARKING' }
  },
  {
    id: 'city_grant',
    deckName: 'INGATLANPIAC',
    text: 'Befektetési alap vagy azonnali kamat?',
    optA: { label: '🏦 +12.000 Ft / telek', desc: 'Minden telked után 4.000 Ft (min. 12k)', effect: 'PROP_DIVIDEND', perProp: 4000, min: 12000 },
    optB: { label: '🎲 Szerencsedobás', desc: 'Dobunk 1 kockával × 5.000 Ft!', effect: 'DICE_BONUS', mult: 5000 }
  },
  {
    id: 'champagne_splash',
    deckName: 'PEZSŐBUMM',
    text: 'Kidurrant a pezsgő! Válaszd ki a nyereményed:',
    optA: { label: '✨ +18.000 Ft', desc: 'Biztos szilveszteri bónusz', effect: 'MONEY', amount: 18000 },
    optB: { label: '🅿️ Kassza duplázó', desc: '+10.000 Ft neked + 15k a Parkolóba', effect: 'POT_BOOST', self: 10000, pot: 15000 }
  }
];

const monopoly = {
  init(room, options = {}) {
    const spaces = datasets.monopolyData.spaces.map(s => ({
      ...s,
      ownerId: null,
      houses: 0, // 0..4, 5 = hotel
      mortgaged: false
    }));
    const startCash = Number(options.startCash) || 150000;
    const startProps = options.startProps !== undefined ? Number(options.startProps) : 2;
    const units = room.teams.slice(0, 6).map((t, i) => ({
      id: t.id,
      name: t.name,
      color: t.color,
      token: TOKEN_ICONS[i % TOKEN_ICONS.length],
      pos: 0,
      cash: startCash,
      inJail: false,
      jailTurns: 0,
      jailFreeCards: 0,
      doubleStreak: 0,
      bankrupt: false,
      debt: null
    }));

    const buyables = shuffleArray(spaces.filter(s => s.type === 'PROPERTY'));
    units.forEach(u => {
      for (let k = 0; k < startProps; k++) {
        const prop = buyables.pop();
        if (prop) prop.ownerId = u.id;
      }
    });

    const maxRounds = Number(options.rounds) || 12;
    return {
      gameId: 'monopoly',
      phase: 'ROLL', // ROLL | BUY_OR_AUCTION | AUCTION | CARD_CHOICE | STATION_TRAVEL | END_TURN | DEBT | GAME_OVER
      passGoBonus: Number(options.passGoBonus) || 20000,
      rentMultiplier: Number(options.rentMultiplier) || 1,
      spaces,
      units,
      turnIdx: 0,
      round: 1,
      maxRounds,
      freeParkingPot: 10000,
      lastDice: [1, 1],
      diceRollTs: 0,
      rolledDouble: false,
      currentCard: null,
      pendingChoice: null,
      stationChoices: [],
      lastActionSummary: '',
      auction: null, // { spaceIdx, spaceName, highBid, highBidderId, highBidderName, deadline }
      tradeOffer: null, // { fromId, fromName, toId, toName, offerSpaceIdx, offerSpaceName, reqSpaceIdx, reqSpaceName, offerCash, createdAt }
      nextBotAt: 0,
      log: [],
      message: `${units[0]?.name} dob a kockával!`
    };
  },

  addLog(st, text) {
    st.log.unshift(text);
    if (st.log.length > 8) st.log.length = 8;
  },

  nextTurn(room, st, events) {
    const alive = st.units.filter(u => !u.bankrupt);
    if (alive.length <= 1) {
      this.endGame(room, st, events);
      return;
    }
    let next = st.turnIdx + 1;
    let wrapped = false;
    let guard = 0;
    while (st.units[next % st.units.length].bankrupt && guard < st.units.length * 2) {
      next++;
      guard++;
    }
    if (next >= st.units.length) {
      next = next % st.units.length;
      wrapped = true;
    }
    st.turnIdx = next;
    if (wrapped) st.round += 1;
    if (st.round > st.maxRounds) {
      this.endGame(room, st, events);
      return;
    }
    st.phase = 'ROLL';
    st.rolledDouble = false;
    st.currentCard = null;
    st.pendingChoice = null;
    st.stationChoices = [];
    st.lastActionSummary = '';
    st.message = `${st.units[st.turnIdx].name} dob! (${st.round}/${st.maxRounds}. kör)`;
  },

  netWorth(st, unit) {
    if (unit.bankrupt) return 0;
    const propVal = st.spaces
      .filter(s => s.ownerId === unit.id)
      .reduce((sum, s) => sum + Math.round((s.price || 0) * (s.mortgaged ? 0.5 : 1)) + (s.houses || 0) * (s.houseCost || 0), 0);
    return unit.cash + propVal;
  },

  endGame(room, st, events) {
    st.phase = 'GAME_OVER';
    const ranked = st.units
      .map(u => ({ ...u, worth: this.netWorth(st, u) }))
      .sort((a, b) => b.worth - a.worth);
    st.message = `🏆 Győztes: ${ranked[0]?.name} (${ranked[0]?.worth.toLocaleString('hu-HU')} Ft összvagyon)!`;
    soundEv(events, 'applause');
    room.awardChampionship('monopoly', 'Monopoly', ranked.map((u, i) => ({
      id: u.id, isTeam: true, points: Math.max(100, 600 - i * 150), label: u.name
    })));
  },

  hasFullGroup(st, unitId, group) {
    if (!group) return false;
    const grp = st.spaces.filter(s => s.type === 'PROPERTY' && s.group === group);
    return grp.length > 0 && grp.every(s => s.ownerId === unitId && !s.mortgaged);
  },

  canBuildOn(st, unitId, sp) {
    if (!sp || sp.ownerId !== unitId || sp.type !== 'PROPERTY' || sp.mortgaged) return false;
    const maxLevel = this.hasFullGroup(st, unitId, sp.group) ? 5 : 2;
    return (sp.houses || 0) < maxLevel;
  },

  resolveLanding(room, st, unit, events) {
    const sp = st.spaces[unit.pos];
    if ((sp.type === 'PROPERTY' || sp.type === 'STATION') && !sp.ownerId) {
      st.phase = 'BUY_OR_AUCTION';
      st.lastActionSummary = `${unit.token} ${unit.name} ide lépett: ${sp.name} (${sp.price.toLocaleString('hu-HU')} Ft)`;
      st.message = st.lastActionSummary;
      return;
    }

    if (sp.type === 'STATION' && sp.ownerId === unit.id) {
      const otherStations = st.spaces.filter(s => s.type === 'STATION' && s.index !== sp.index);
      if (otherStations.length > 0) {
        st.phase = 'STATION_TRAVEL';
        st.stationChoices = otherStations.map(s => ({ index: s.index, name: s.name, ownerId: s.ownerId }));
        st.lastActionSummary = `🚂 ${unit.name} saját pályaudvarra lépett (${sp.name}) — átszállhatsz egy másikra!`;
        st.message = st.lastActionSummary;
        soundEv(events, 'correct', 500);
        return;
      }
    }

    if ((sp.type === 'PROPERTY' || sp.type === 'STATION') && sp.ownerId && sp.ownerId !== unit.id) {
      if (sp.mortgaged) {
        st.lastActionSummary = `${sp.name} jelzálog alatt áll — nincs bérleti díj!`;
        st.message = st.lastActionSummary;
        st.phase = 'END_TURN';
        return;
      }
      const owner = st.units.find(u => u.id === sp.ownerId);
      let rent = sp.rent || 1000;
      if (sp.type === 'STATION') {
        const cnt = st.spaces.filter(x => x.type === 'STATION' && x.ownerId === owner?.id && !x.mortgaged).length;
        rent = 2500 * Math.pow(2, Math.max(0, cnt - 1));
      } else if (sp.houses > 0) {
        rent = Math.round(rent * (1 + sp.houses * 1.8));
      } else if (owner && this.hasFullGroup(st, owner.id, sp.group)) {
        rent *= 2;
      }
      rent = Math.round(rent * (st.rentMultiplier || 1));

      if (unit.cash >= rent) {
        unit.cash -= rent;
        if (owner) owner.cash += rent;
        st.lastActionSummary = `💸 ${unit.name} bérleti díjat fizetett ${owner?.name}-nak: ${rent.toLocaleString('hu-HU')} Ft`;
        this.addLog(st, st.lastActionSummary);
        st.message = st.lastActionSummary;
        soundEv(events, 'wrong', 700);
        st.phase = 'END_TURN';
      } else {
        unit.debt = { amount: rent, creditorId: owner?.id || null, label: `${sp.name} bérleti díj (${owner?.name})` };
        st.phase = 'DEBT';
        st.lastActionSummary = `⚠️ ${unit.name} nem tud ${rent.toLocaleString('hu-HU')} Ft bérleti díjat fizetni!`;
        st.message = st.lastActionSummary;
        soundEv(events, 'wrong', 700);
      }
      return;
    }

    if (sp.type === 'TAX') {
      const amt = sp.amount || 10000;
      if (unit.cash >= amt) {
        unit.cash -= amt;
        st.freeParkingPot += amt;
        st.lastActionSummary = `🥂 ${unit.name} Pezsgőadót fizetett (-${amt.toLocaleString('hu-HU')} Ft)`;
        this.addLog(st, st.lastActionSummary);
        st.message = st.lastActionSummary;
        soundEv(events, 'wrong', 700);
        st.phase = 'END_TURN';
      } else {
        unit.debt = { amount: amt, creditorId: null, label: 'Pezsgőadó' };
        st.phase = 'DEBT';
        st.lastActionSummary = `⚠️ ${unit.name} adótartozásban van (${amt.toLocaleString('hu-HU')} Ft)!`;
        st.message = st.lastActionSummary;
        soundEv(events, 'wrong', 700);
      }
      return;
    }

    if (sp.type === 'FREE_PARKING') {
      const pot = st.freeParkingPot;
      unit.cash += pot;
      st.lastActionSummary = `🅿️ ${unit.name} elvitte a Parkoló kasszát (+${pot.toLocaleString('hu-HU')} Ft)!`;
      this.addLog(st, st.lastActionSummary);
      st.freeParkingPot = 5000;
      st.message = st.lastActionSummary;
      soundEv(events, 'applause', 700);
      st.phase = 'END_TURN';
      return;
    }

    if (sp.type === 'GOTOJAIL') {
      unit.pos = 7;
      unit.inJail = true;
      unit.jailTurns = 0;
      unit.doubleStreak = 0;
      st.rolledDouble = false;
      st.lastActionSummary = `🚔 ${unit.name} a Kijózanítóba került!`;
      this.addLog(st, st.lastActionSummary);
      st.message = st.lastActionSummary;
      soundEv(events, 'wrong', 700);
      st.phase = 'END_TURN';
      return;
    }

    if (sp.type === 'CHANCE' || sp.type === 'COMMUNITY') {
      if (Math.random() < 0.65 && MONOPOLY_CHOICE_CARDS.length > 0) {
        const c = MONOPOLY_CHOICE_CARDS[Math.floor(Math.random() * MONOPOLY_CHOICE_CARDS.length)];
        st.pendingChoice = c;
        st.currentCard = { deckName: c.deckName, text: c.text };
        st.phase = 'CARD_CHOICE';
        st.lastActionSummary = `🃏 ${unit.name} döntéskártyát húzott: ${c.deckName}`;
        st.message = st.lastActionSummary;
        soundEv(events, 'card_deal', 500);
        return;
      }
      const cards = datasets.monopolyData.cards || [];
      const card = cards[Math.floor(Math.random() * cards.length)];
      if (card) {
        st.currentCard = { ...card, deckName: sp.type === 'CHANCE' ? 'SZERENCSE' : 'BULIKASSZA' };
        if (card.effect === 'MONEY') {
          if (card.amount >= 0) {
            unit.cash += card.amount;
          } else if (unit.cash >= Math.abs(card.amount)) {
            unit.cash += card.amount;
            st.freeParkingPot += Math.abs(card.amount);
          } else {
            unit.debt = { amount: Math.abs(card.amount), creditorId: null, label: 'Kártyabírság' };
            st.phase = 'DEBT';
            this.addLog(st, `🃏 ${unit.name}: ${card.text}`);
            st.message = card.text;
            return;
          }
        } else if (card.effect === 'MOVE_TO') {
          const oldP = unit.pos;
          unit.pos = card.target;
          if (unit.pos === 0 || unit.pos < oldP) {
            const goBonus = st.passGoBonus || 20000;
            unit.cash += goBonus;
          }
          if (unit.pos === 14) {
            unit.cash += st.freeParkingPot;
            st.freeParkingPot = 5000;
          }
        } else if (card.effect === 'JAIL') {
          unit.pos = 7;
          unit.inJail = true;
          unit.jailTurns = 0;
          st.rolledDouble = false;
        } else if (card.effect === 'FREE_JAIL') {
          unit.jailFreeCards = (unit.jailFreeCards || 0) + 1;
        } else if (card.effect === 'COLLECT_ALL') {
          st.units.forEach(o => {
            if (o.id !== unit.id && !o.bankrupt) {
              const p = Math.max(0, Math.min(o.cash, card.amount));
              o.cash -= p;
              unit.cash += p;
            }
          });
        } else if (card.effect === 'PAY_ALL') {
          st.units.forEach(o => {
            if (o.id !== unit.id && !o.bankrupt) {
              const p = Math.max(0, Math.min(unit.cash, card.amount));
              unit.cash -= p;
              o.cash += p;
            }
          });
        }
        st.lastActionSummary = `🃏 ${unit.name}: ${card.text}`;
        this.addLog(st, st.lastActionSummary);
        st.message = st.lastActionSummary;
        soundEv(events, card.effect === 'JAIL' || card.amount < 0 ? 'wrong' : 'correct', 700);
      }
      st.phase = 'END_TURN';
      return;
    }

    st.lastActionSummary = `${unit.token} ${unit.name} itt áll: ${sp.name}`;
    st.message = st.lastActionSummary;
    st.phase = 'END_TURN';
  },

  onAction(room, player, action, events) {
    const st = room.gameState;
    if (st.phase === 'GAME_OVER') return false;
    const unit = st.units[st.turnIdx];
    const myUnit = st.units.find(u => u.id === player.teamId);
    if (!myUnit || myUnit.bankrupt) return false;

    // Live Auction Bidding (anyone!)
    if (st.phase === 'AUCTION' && action.type === 'auction_bid' && st.auction) {
      const inc = Number(action.inc) || 2000;
      const newBid = st.auction.highBid + inc;
      if (myUnit.cash < newBid) return false;
      st.auction.highBid = newBid;
      st.auction.highBidderId = myUnit.id;
      st.auction.highBidderName = myUnit.name;
      st.auction.deadline = Math.max(st.auction.deadline, Date.now() + 5000);
      st.message = `🔨 ÁRVERÉS: ${myUnit.name} -> ${newBid.toLocaleString('hu-HU')} Ft!`;
      soundEv(events, 'correct');
      return true;
    }

    // Trade acceptance / decline
    if (st.tradeOffer && action.type === 'respond_trade' && myUnit.id === st.tradeOffer.toId) {
      const offer = st.tradeOffer;
      const from = st.units.find(u => u.id === offer.fromId);
      if (action.accept && from && !from.bankrupt) {
        const s1 = offer.offerSpaceIdx !== null && offer.offerSpaceIdx !== undefined ? st.spaces[offer.offerSpaceIdx] : null;
        const s2 = st.spaces[offer.reqSpaceIdx];
        const cashAmt = Math.max(0, Number(offer.offerCash) || 0);
        const s1Ok = !s1 || (s1.ownerId === from.id && (s1.houses || 0) === 0);
        const s2Ok = s2 && s2.ownerId === myUnit.id && (s2.houses || 0) === 0;
        const cashOk = from.cash >= cashAmt;
        if (s1Ok && s2Ok && cashOk) {
          if (cashAmt > 0) {
            from.cash -= cashAmt;
            myUnit.cash += cashAmt;
          }
          if (s1) s1.ownerId = myUnit.id;
          s2.ownerId = from.id;
          const parts = [];
          if (s1) parts.push(s1.name);
          if (cashAmt > 0) parts.push(`${cashAmt.toLocaleString('hu-HU')} Ft`);
          this.addLog(st, `🤝 Üzlet megkötve: ${from.name} (${parts.join(' + ')}) ⇄ ${myUnit.name} (${s2.name})`);
          st.message = `🤝 Sikeres üzlet: ${s2.name} gazdát cserélt!`;
          soundEv(events, 'applause');
        }
      } else if (from) {
        this.addLog(st, `❌ ${myUnit.name} elutasította ${from.name} ajánlatát.`);
        st.message = `❌ ${myUnit.name} elutasította az ajánlatot.`;
        soundEv(events, 'wrong');
      }
      st.tradeOffer = null;
      return true;
    }

    if (myUnit.id !== unit.id) return false;

    if (action.type === 'build_house') {
      const sp = st.spaces[Number(action.spaceIdx)];
      if (!this.canBuildOn(st, unit.id, sp) || unit.cash < sp.houseCost) return false;
      unit.cash -= sp.houseCost;
      sp.houses += 1;
      this.addLog(st, `🏠 ${unit.name} épített (${sp.houses === 5 ? 'Hotel' : `${sp.houses}. ház`}): ${sp.name}`);
      soundEv(events, 'correct');
      return true;
    }

    if (action.type === 'sell_house') {
      const sp = st.spaces[Number(action.spaceIdx)];
      if (!sp || sp.ownerId !== unit.id || sp.houses <= 0) return false;
      const refund = Math.round((sp.houseCost || 5000) * 0.5);
      sp.houses -= 1;
      unit.cash += refund;
      this.addLog(st, `🏚️ ${unit.name} eladott egy házat (${sp.name}, +${refund.toLocaleString('hu-HU')} Ft)`);
      soundEv(events, 'card_deal');
      return true;
    }

    if (action.type === 'mortgage_property') {
      const sp = st.spaces[Number(action.spaceIdx)];
      if (!sp || sp.ownerId !== unit.id || sp.houses > 0 || sp.mortgaged) return false;
      const val = Math.round((sp.price || 0) * 0.5);
      sp.mortgaged = true;
      unit.cash += val;
      this.addLog(st, `🏦 ${unit.name} jelzálogba adta: ${sp.name} (+${val.toLocaleString('hu-HU')} Ft)`);
      soundEv(events, 'card_deal');
      return true;
    }

    if (action.type === 'unmortgage_property') {
      const sp = st.spaces[Number(action.spaceIdx)];
      if (!sp || sp.ownerId !== unit.id || !sp.mortgaged) return false;
      const cost = Math.round((sp.price || 0) * 0.55);
      if (unit.cash < cost) return false;
      sp.mortgaged = false;
      unit.cash -= cost;
      this.addLog(st, `🔓 ${unit.name} kiváltotta: ${sp.name} (-${cost.toLocaleString('hu-HU')} Ft)`);
      soundEv(events, 'correct');
      return true;
    }

    if (st.phase === 'DEBT' && unit.debt) {
      if (action.type === 'pay_debt' && unit.cash >= unit.debt.amount) {
        const amt = unit.debt.amount;
        unit.cash -= amt;
        if (unit.debt.creditorId) {
          const cred = st.units.find(u => u.id === unit.debt.creditorId);
          if (cred) cred.cash += amt;
        } else {
          st.freeParkingPot += amt;
        }
        this.addLog(st, `💸 ${unit.name} rendezte a tartozását (${amt.toLocaleString('hu-HU')} Ft)!`);
        unit.debt = null;
        st.phase = 'END_TURN';
        soundEv(events, 'correct');
        return true;
      }
      if (action.type === 'declare_bankruptcy') {
        if (unit.debt.creditorId) {
          const cred = st.units.find(u => u.id === unit.debt.creditorId);
          if (cred) cred.cash += Math.max(0, unit.cash);
        }
        unit.cash = 0;
        unit.debt = null;
        unit.bankrupt = true;
        st.spaces.forEach(s => {
          if (s.ownerId === unit.id) {
            s.ownerId = null;
            s.houses = 0;
            s.mortgaged = false;
          }
        });
        this.addLog(st, `🏳️ ${unit.name} csődöt jelentett és kiesett!`);
        soundEv(events, 'explosion');
        this.nextTurn(room, st, events);
        return true;
      }
    }

    if (action.type === 'propose_trade') {
      const to = st.units.find(u => u.id === action.toId && u.id !== unit.id && !u.bankrupt);
      const s2 = st.spaces[Number(action.reqSpaceIdx)];
      const hasOfferProp = action.offerSpaceIdx !== null && action.offerSpaceIdx !== undefined && action.offerSpaceIdx !== '';
      const s1 = hasOfferProp ? st.spaces[Number(action.offerSpaceIdx)] : null;
      const offerCash = Math.max(0, Math.round(Number(action.offerCash) || 0));
      if (!to || !s2 || s2.ownerId !== to.id || (s2.houses || 0) > 0) return false;
      if (s1 && (s1.ownerId !== unit.id || (s1.houses || 0) > 0)) return false;
      if (!s1 && offerCash <= 0) return false;
      if (unit.cash < offerCash) return false;
      st.tradeOffer = {
        fromId: unit.id,
        fromName: unit.name,
        toId: to.id,
        toName: to.name,
        offerSpaceIdx: s1 ? s1.index : null,
        offerSpaceName: s1 ? s1.name : null,
        reqSpaceIdx: s2.index,
        reqSpaceName: s2.name,
        offerCash,
        createdAt: Date.now()
      };
      const parts = [];
      if (s1) parts.push(s1.name);
      if (offerCash > 0) parts.push(`${offerCash.toLocaleString('hu-HU')} Ft`);
      this.addLog(st, `🤝 ${unit.name} ajánlatot küldött ${to.name}-nak: ${parts.join(' + ')} ⇄ ${s2.name}`);
      st.message = `🤝 Ajánlat elküldve ${to.name} részére!`;
      soundEv(events, 'card_deal');
      return true;
    }

    if (st.phase === 'CARD_CHOICE' && action.type === 'resolve_card_choice' && st.pendingChoice) {
      const card = st.pendingChoice;
      const opt = action.choice === 'B' ? card.optB : card.optA;
      st.pendingChoice = null;
      let summary = `${unit.name}: ${opt.label}`;
      if (opt.effect === 'MONEY') {
        unit.cash += opt.amount;
        summary = `💰 ${unit.name} választotta: ${opt.label} (+${opt.amount.toLocaleString('hu-HU')} Ft)!`;
        soundEv(events, 'correct');
      } else if (opt.effect === 'GAMBLE') {
        if (Math.random() < 0.5) {
          unit.cash += opt.win;
          summary = `🎰 JACKPOT! ${unit.name} nyert +${opt.win.toLocaleString('hu-HU')} Ft-ot!`;
          soundEv(events, 'applause');
        } else {
          const loss = Math.max(0, Math.min(unit.cash, opt.lose));
          unit.cash -= loss;
          st.freeParkingPot += loss;
          summary = `🎰 Nem jött be! ${unit.name} vesztett -${loss.toLocaleString('hu-HU')} Ft-ot.`;
          soundEv(events, 'wrong');
        }
      } else if (opt.effect === 'FREE_HOUSE') {
        const target = st.spaces.find(s => this.canBuildOn(st, unit.id, s));
        if (target) {
          target.houses += 1;
          summary = `🏗️ ${unit.name} ingyen házat kapott ide: ${target.name}!`;
        } else {
          unit.cash += opt.fallback;
          summary = `🏗️ ${unit.name} építési támogatást kapott (+${opt.fallback.toLocaleString('hu-HU')} Ft)!`;
        }
        soundEv(events, 'correct');
      } else if (opt.effect === 'COLLECT_ALL') {
        let total = 0;
        st.units.forEach(o => {
          if (o.id !== unit.id && !o.bankrupt) {
            const pay = Math.max(0, Math.min(o.cash, opt.amount));
            o.cash -= pay;
            unit.cash += pay;
            total += pay;
          }
        });
        summary = `🥂 ${unit.name} beszedett összesen +${total.toLocaleString('hu-HU')} Ft bulipénzt!`;
        soundEv(events, 'applause');
      } else if (opt.effect === 'VIP_JAIL') {
        unit.jailFreeCards = (unit.jailFreeCards || 0) + 1;
        unit.cash += opt.amount;
        summary = `🎟️ ${unit.name} kapott egy VIP Szabadulókártyát + ${opt.amount.toLocaleString('hu-HU')} Ft-ot!`;
        soundEv(events, 'correct');
      } else if (opt.effect === 'GOTO_START') {
        unit.pos = 0;
        const goBonus = st.passGoBonus || 20000;
        unit.cash += goBonus;
        summary = `🏁 ${unit.name} a START-ra ugrott (+${goBonus.toLocaleString('hu-HU')} Ft)!`;
        soundEv(events, 'applause');
      } else if (opt.effect === 'GOTO_PARKING') {
        unit.pos = 14;
        const pot = st.freeParkingPot;
        unit.cash += pot;
        st.freeParkingPot = 5000;
        summary = `🅿️ ${unit.name} a Parkolóba taxizott és elvitte a ${pot.toLocaleString('hu-HU')} Ft kasszát!`;
        soundEv(events, 'applause');
      } else if (opt.effect === 'PROP_DIVIDEND') {
        const cnt = st.spaces.filter(s => s.ownerId === unit.id).length;
        const amt = Math.max(opt.min, cnt * opt.perProp);
        unit.cash += amt;
        summary = `🏦 ${unit.name} osztalékot kapott: +${amt.toLocaleString('hu-HU')} Ft!`;
        soundEv(events, 'correct');
      } else if (opt.effect === 'DICE_BONUS') {
        const d = 1 + Math.floor(Math.random() * 6);
        const amt = d * opt.mult;
        unit.cash += amt;
        st.lastDice = [d, d];
        summary = `🎲 ${unit.name} ${d}-est dobott -> +${amt.toLocaleString('hu-HU')} Ft!`;
        soundEv(events, 'applause');
      } else if (opt.effect === 'POT_BOOST') {
        unit.cash += opt.self;
        st.freeParkingPot += opt.pot;
        summary = `✨ ${unit.name} +${opt.self.toLocaleString('hu-HU')} Ft-ot kapott, a Parkolóba +${opt.pot.toLocaleString('hu-HU')} Ft került!`;
        soundEv(events, 'correct');
      }
      st.lastActionSummary = summary;
      this.addLog(st, summary);
      st.message = summary;
      st.phase = 'END_TURN';
      return true;
    }

    if (st.phase === 'STATION_TRAVEL' && action.type === 'station_travel') {
      st.stationChoices = [];
      if (action.stay) {
        st.lastActionSummary = `🚂 ${unit.name} maradt a jelenlegi pályaudvaron.`;
        st.message = st.lastActionSummary;
        st.phase = 'END_TURN';
        return true;
      }
      const targetIdx = Number(action.targetIdx);
      const target = st.spaces[targetIdx];
      if (!target || target.type !== 'STATION' || targetIdx === unit.pos) return false;
      const oldPos = unit.pos;
      unit.pos = targetIdx;
      if (unit.pos < oldPos) {
        const goBonus = st.passGoBonus || 20000;
        unit.cash += goBonus;
        this.addLog(st, `🎉 ${unit.name} áthaladt a START-on (+${goBonus.toLocaleString('hu-HU')} Ft)!`);
      }
      st.lastActionSummary = `🚂 Expressz vonat: ${unit.name} átutazott ide -> ${target.name}!`;
      this.addLog(st, st.lastActionSummary);
      st.message = st.lastActionSummary;
      if (!target.ownerId) {
        st.phase = 'BUY_OR_AUCTION';
      } else if (target.ownerId !== unit.id) {
        this.resolveLanding(room, st, unit, events);
      } else {
        st.phase = 'END_TURN';
      }
      return true;
    }

    if (st.phase === 'ROLL' && unit.inJail && action.type === 'pay_bail') {
      if (unit.jailFreeCards > 0) {
        unit.jailFreeCards -= 1;
        unit.inJail = false;
        unit.jailTurns = 0;
        this.addLog(st, `🎟️ ${unit.name} VIP szabadulókártyával kijutott!`);
      } else if (unit.cash >= 5000) {
        unit.cash -= 5000;
        st.freeParkingPot += 5000;
        unit.inJail = false;
        unit.jailTurns = 0;
        this.addLog(st, `💸 ${unit.name} kifizette az 5.000 Ft óvadékot!`);
      } else {
        return false;
      }
      st.message = `${unit.name} kiszabadult! Dobj a kockával!`;
      soundEv(events, 'correct');
      return true;
    }

    if (st.phase === 'ROLL' && action.type === 'roll_dice') {
      const d1 = 1 + Math.floor(Math.random() * 6);
      const d2 = 1 + Math.floor(Math.random() * 6);
      const isDouble = d1 === d2;
      st.lastDice = [d1, d2];
      st.diceRollTs = Date.now();
      st.currentCard = null;
      soundEv(events, 'dice');

      if (unit.inJail) {
        if (isDouble) {
          unit.inJail = false;
          unit.jailTurns = 0;
          st.rolledDouble = false;
          this.addLog(st, `🎲 ${unit.name} duplát dobott (${d1}+${d2}) és kiszabadult!`);
        } else {
          unit.jailTurns = (unit.jailTurns || 0) + 1;
          if (unit.jailTurns >= 3) {
            unit.inJail = false;
            unit.jailTurns = 0;
            if (unit.cash >= 5000) {
              unit.cash -= 5000;
              st.freeParkingPot += 5000;
              this.addLog(st, `🍾 ${unit.name} 3. kör után kijózanodott (-5.000 Ft)!`);
            } else {
              unit.debt = { amount: 5000, creditorId: null, label: 'Kijózanító óvadék' };
              st.phase = 'DEBT';
              st.message = `⚠️ ${unit.name} nem tudja kifizetni az 5.000 Ft óvadékot!`;
              return true;
            }
          } else {
            st.rolledDouble = false;
            st.lastActionSummary = `🚔 ${unit.name} nem dobott duplát (${d1}+${d2}), marad a Kijózanítóban (${unit.jailTurns}/3).`;
            st.message = st.lastActionSummary;
            st.phase = 'END_TURN';
            return true;
          }
        }
      } else {
        if (isDouble) {
          unit.doubleStreak = (unit.doubleStreak || 0) + 1;
          if (unit.doubleStreak >= 3) {
            unit.pos = 7;
            unit.inJail = true;
            unit.jailTurns = 0;
            unit.doubleStreak = 0;
            st.rolledDouble = false;
            st.lastActionSummary = `🚔 ${unit.name} 3× duplát dobott! Irány a Kijózanító!`;
            this.addLog(st, st.lastActionSummary);
            st.message = st.lastActionSummary;
            soundEv(events, 'wrong');
            st.phase = 'END_TURN';
            return true;
          }
          st.rolledDouble = true;
          this.addLog(st, `🎲 DUPLA! ${unit.name} (${d1}+${d2}) újra dobhat a kör végén!`);
        } else {
          unit.doubleStreak = 0;
          st.rolledDouble = false;
        }
      }

      const oldPos = unit.pos;
      unit.pos = (unit.pos + d1 + d2) % st.spaces.length;
      if (unit.pos < oldPos) {
        const goBonus = st.passGoBonus || 20000;
        unit.cash += goBonus;
        this.addLog(st, `🎉 ${unit.name} áthaladt a START-on (+${goBonus.toLocaleString('hu-HU')} Ft)!`);
      }

      this.resolveLanding(room, st, unit, events);
      return true;
    }

    if (st.phase === 'BUY_OR_AUCTION') {
      const sp = st.spaces[unit.pos];
      if (action.type === 'buy_property' && unit.cash >= sp.price) {
        unit.cash -= sp.price;
        sp.ownerId = unit.id;
        st.lastActionSummary = `🏡 ${unit.name} megvette: ${sp.name} (${sp.price.toLocaleString('hu-HU')} Ft)!`;
        this.addLog(st, st.lastActionSummary);
        st.message = st.lastActionSummary;
        soundEv(events, 'correct');
        st.phase = 'END_TURN';
        return true;
      }
      if (action.type === 'start_auction') {
        st.phase = 'AUCTION';
        st.auction = {
          spaceIdx: sp.index,
          spaceName: sp.name,
          highBid: Math.round(sp.price * 0.4),
          highBidderId: null,
          highBidderName: 'Senki még',
          deadline: Date.now() + 10000
        };
        st.message = `🔨 ÁRVERÉS INDULT: ${sp.name}!`;
        return true;
      }
    }

    if (st.phase === 'END_TURN' && action.type === 'end_turn') {
      if (st.rolledDouble && !unit.inJail && !unit.bankrupt) {
        st.rolledDouble = false;
        st.currentCard = null;
        st.phase = 'ROLL';
        st.message = `🎲 Dupla miatt ${unit.name} újra dob!`;
        soundEv(events, 'dice');
      } else {
        this.nextTurn(room, st, events);
      }
      return true;
    }

    return false;
  },

  onTick(room, _dt, events) {
    const st = room.gameState;
    if (st.phase === 'AUCTION' && st.auction && Date.now() >= st.auction.deadline) {
      const sp = st.spaces[st.auction.spaceIdx];
      if (st.auction.highBidderId) {
        const winner = st.units.find(u => u.id === st.auction.highBidderId);
        if (winner && winner.cash >= st.auction.highBid) {
          winner.cash -= st.auction.highBid;
          sp.ownerId = winner.id;
          st.lastActionSummary = `🔨 ${winner.name} megnyerte az árverést: ${sp.name} (${st.auction.highBid.toLocaleString('hu-HU')} Ft)`;
          this.addLog(st, st.lastActionSummary);
          st.message = st.lastActionSummary;
          soundEv(events, 'applause');
        }
      } else {
        st.lastActionSummary = `🔨 Senki nem licitált erre: ${sp.name}.`;
        this.addLog(st, st.lastActionSummary);
        st.message = st.lastActionSummary;
      }
      st.auction = null;
      st.phase = 'END_TURN';
      return true;
    }
    return false;
  },

  onBotTick(room, now, events) {
    const st = room.gameState;
    if (st.phase === 'GAME_OVER') return false;
    if (now < (st.nextBotAt || 0)) return false;

    const botOf = (uId) => Array.from(room.players.values()).find(p => p.isBot && p.teamId === uId);

    // Bot responds to incoming trade offer
    if (st.tradeOffer) {
      const targetBot = botOf(st.tradeOffer.toId);
      if (targetBot) {
        st.nextBotAt = now + 1200;
        const s1 = st.tradeOffer.offerSpaceIdx !== null ? st.spaces[st.tradeOffer.offerSpaceIdx] : null;
        const s2 = st.spaces[st.tradeOffer.reqSpaceIdx];
        const offerVal = (s1 ? (s1.price || 0) : 0) + (st.tradeOffer.offerCash || 0);
        const targetVal = (s2?.price || 15000) * 1.12;
        this.onAction(room, targetBot, { type: 'respond_trade', accept: offerVal >= targetVal }, events);
        return true;
      }
    }

    // Active bot bidding in live auctions
    if (st.phase === 'AUCTION' && st.auction) {
      const sp = st.spaces[st.auction.spaceIdx];
      const maxWilling = Math.round((sp?.price || 15000) * 0.92);
      const biddingBot = st.units
        .filter(u => !u.bankrupt && u.id !== st.auction.highBidderId && u.cash >= st.auction.highBid + 2000 && st.auction.highBid + 2000 <= maxWilling)
        .map(u => ({ u, p: botOf(u.id) }))
        .find(x => x.p);
      if (biddingBot) {
        st.nextBotAt = now + 1400;
        const inc = biddingBot.u.cash >= st.auction.highBid + 5000 && st.auction.highBid + 5000 <= maxWilling ? 5000 : 2000;
        this.onAction(room, biddingBot.p, { type: 'auction_bid', inc }, events);
        return true;
      }
      return false;
    }

    const unit = st.units[st.turnIdx];
    const bot = unit ? botOf(unit.id) : null;
    if (!bot) return false;

    st.nextBotAt = now + 1600;

    if (st.phase === 'CARD_CHOICE' && st.pendingChoice) {
      this.onAction(room, bot, { type: 'resolve_card_choice', choice: Math.random() < 0.5 ? 'A' : 'B' }, events);
      return true;
    }
    if (st.phase === 'STATION_TRAVEL') {
      const freeSt = (st.stationChoices || []).find(s => !s.ownerId);
      this.onAction(room, bot, freeSt ? { type: 'station_travel', targetIdx: freeSt.index } : { type: 'station_travel', stay: true }, events);
      return true;
    }

    if (st.phase === 'ROLL') {
      if (unit.inJail && (unit.jailFreeCards > 0 || unit.cash >= 25000)) {
        this.onAction(room, bot, { type: 'pay_bail' }, events);
        return true;
      }
      this.onAction(room, bot, { type: 'roll_dice' }, events);
      return true;
    }
    if (st.phase === 'BUY_OR_AUCTION') {
      const sp = st.spaces[unit.pos];
      if (unit.cash >= sp.price + 15000) {
        this.onAction(room, bot, { type: 'buy_property' }, events);
      } else {
        this.onAction(room, bot, { type: 'start_auction' }, events);
      }
      return true;
    }
    if (st.phase === 'DEBT' && unit.debt) {
      if (unit.cash >= unit.debt.amount) {
        this.onAction(room, bot, { type: 'pay_debt' }, events);
        return true;
      }
      const mProp = st.spaces.find(s => s.ownerId === unit.id && s.houses === 0 && !s.mortgaged);
      if (mProp) {
        this.onAction(room, bot, { type: 'mortgage_property', spaceIdx: mProp.index }, events);
        return true;
      }
      const hProp = st.spaces.find(s => s.ownerId === unit.id && s.houses > 0);
      if (hProp) {
        this.onAction(room, bot, { type: 'sell_house', spaceIdx: hProp.index }, events);
        return true;
      }
      this.onAction(room, bot, { type: 'declare_bankruptcy' }, events);
      return true;
    }
    if (st.phase === 'END_TURN') {
      const buildTarget = st.spaces.find(s => this.canBuildOn(st, unit.id, s) && unit.cash >= s.houseCost + 18000);
      if (buildTarget) {
        this.onAction(room, bot, { type: 'build_house', spaceIdx: buildTarget.index }, events);
        return true;
      }
      this.onAction(room, bot, { type: 'end_turn' }, events);
      return true;
    }
    return false;
  },

  onForceNext(room, events) {
    const st = room.gameState;
    if (st.phase === 'AUCTION' && st.auction) {
      st.auction.deadline = Date.now();
      this.onTick(room, 0, events);
    } else if (st.phase !== 'GAME_OVER') {
      this.nextTurn(room, st, events);
    }
  },

  getPublicState(room) {
    const st = room.gameState;
    return {
      gameId: 'monopoly',
      phase: st.phase,
      spaces: st.spaces,
      units: st.units.map(u => ({ ...u, worth: this.netWorth(st, u) })),
      turnUnitId: st.units[st.turnIdx]?.id || null,
      round: st.round,
      maxRounds: st.maxRounds,
      freeParkingPot: st.freeParkingPot,
      lastDice: st.lastDice,
      diceRollTs: st.diceRollTs,
      rolledDouble: st.rolledDouble,
      currentCard: st.currentCard,
      pendingChoice: st.pendingChoice,
      stationChoices: st.stationChoices,
      lastActionSummary: st.lastActionSummary,
      auction: st.auction,
      tradeOffer: st.tradeOffer,
      log: st.log,
      message: st.message
    };
  },

  getPrivateState(room, player) {
    const st = room.gameState;
    const myUnit = st.units.find(u => u.id === player.teamId);
    const isMyTurn = st.units[st.turnIdx]?.id === player.teamId;
    const myProps = st.spaces.filter(s => s.ownerId === player.teamId);
    const buildable = myProps.filter(s => this.canBuildOn(st, player.teamId, s));
    const sellable = myProps.filter(s => s.houses > 0);
    const mortgageable = myProps.filter(s => s.houses === 0 && !s.mortgaged);
    const unmortgageable = myProps.filter(s => s.mortgaged);
    return {
      isMyTurn,
      myUnitId: player.teamId,
      myCash: myUnit?.cash || 0,
      myUnit: myUnit ? { pos: myUnit.pos, inJail: myUnit.inJail, jailTurns: myUnit.jailTurns, jailFreeCards: myUnit.jailFreeCards, debt: myUnit.debt, bankrupt: myUnit.bankrupt } : null,
      landedSpace: myUnit ? st.spaces[myUnit.pos] : null,
      myProps,
      buildable,
      sellable,
      mortgageable,
      unmortgageable,
      tradeOffer: st.tradeOffer && (st.tradeOffer.toId === player.teamId || st.tradeOffer.fromId === player.teamId) ? st.tradeOffer : null
    };
  }
};

// ============================================================================
// 7. RÖMI – 106 LAPOS MAGYAR SZABÁLYOKKAL
// ============================================================================
const SUITS = ['♠', '♥', '♦', '♣'];
const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

function buildRummyDeck(jokerCount = 2) {
  const deck = [];
  let uid = 1;
  for (let copy = 0; copy < 2; copy++) {
    for (const suit of SUITS) {
      for (const rank of RANKS) {
        deck.push({ id: `c_${uid++}`, suit, rank, isJoker: false });
      }
    }
  }
  const jCount = Math.max(0, Math.min(4, Number(jokerCount)));
  for (let j = 0; j < jCount; j++) {
    deck.push({ id: `c_${uid++}`, suit: 'JOKER', rank: 'JOKER', isJoker: true });
  }
  return shuffleArray(deck);
}

function rankVal(rank) {
  if (rank === 'A') return 14;
  if (rank === 'K') return 13;
  if (rank === 'Q') return 12;
  if (rank === 'J') return 11;
  return Number(rank);
}

function cardPoints(card, asLowAce = false) {
  if (card.isJoker) return 0;
  if (card.rank === 'A') return asLowAce ? 1 : 11;
  if (['J', 'Q', 'K'].includes(card.rank)) return 10;
  return Number(card.rank);
}

function validateRummyMeld(cards) {
  if (!Array.isArray(cards) || cards.length < 3) return { valid: false };
  const jokers = cards.filter(c => c.isJoker);
  const reals = cards.filter(c => !c.isJoker);
  if (reals.length === 0) return { valid: false };

  // Check SET (Terc/Kvart)
  if (cards.length <= 4) {
    const firstRank = reals[0].rank;
    const allSameRank = reals.every(c => c.rank === firstRank);
    const suits = new Set(reals.map(c => c.suit));
    if (allSameRank && suits.size === reals.length && jokers.length <= 2) {
      const ptsPerCard = cardPoints(reals[0], false);
      return { valid: true, kind: 'SET', points: ptsPerCard * cards.length, ordered: cards };
    }
  }

  // Check RUN (Sor)
  const suit = reals[0].suit;
  if (reals.every(c => c.suit === suit)) {
    for (const aceLow of [false, true]) {
      const vals = reals.map(c => (c.rank === 'A' && aceLow ? 1 : rankVal(c.rank))).sort((a, b) => a - b);
      // No duplicates
      if (new Set(vals).size !== vals.length) continue;
      let gaps = 0;
      for (let i = 1; i < vals.length; i++) gaps += (vals[i] - vals[i - 1] - 1);
      if (gaps <= jokers.length) {
        const minV = vals[0];
        const maxV = minV + cards.length - 1;
        // Extend if remaining jokers at ends
        const span = vals[vals.length - 1] - minV + 1;
        const remJokers = jokers.length - gaps;
        const startV = Math.max(aceLow ? 1 : 2, minV - Math.max(0, (minV + span - 1 + remJokers) - 14));
        if (startV + cards.length - 1 <= 14) {
          let pts = 0;
          for (let v = startV; v < startV + cards.length; v++) {
            if (v === 1) pts += 1;
            else if (v === 14) pts += 11;
            else if (v >= 11) pts += 10;
            else pts += v;
          }
          // Order cards nicely
          const ordered = [];
          let jIdx = 0;
          for (let v = startV; v < startV + cards.length; v++) {
            const found = reals.find(c => (c.rank === 'A' && aceLow ? 1 : rankVal(c.rank)) === v);
            ordered.push(found || jokers[jIdx++]);
          }
          return { valid: true, kind: 'RUN', points: pts, ordered };
        }
      }
    }
  }

  return { valid: false };
}

const romi = {
  init(room, options = {}) {
    const openPoints = Number(options.openPoints) || 51;
    const handSize = Number(options.handSize) === 10 ? 10 : 14;
    const jokerCount = options.jokerCount !== undefined ? Number(options.jokerCount) : 2;
    const winPoints = Number(options.winPoints) || 400;
    const seats = room.teams.slice(0, 6).map(t => ({
      id: t.id,
      name: t.name,
      color: t.color,
      hand: [],
      hasOpened: false
    }));
    const startIdx = options.startTeamId ? Math.max(0, seats.findIndex(s => s.id === options.startTeamId)) : 0;
    const deck = buildRummyDeck(jokerCount);
    seats.forEach((s, idx) => {
      const n = idx === startIdx ? handSize + 1 : handSize;
      for (let i = 0; i < n; i++) s.hand.push(deck.pop());
    });
    const discard = [deck.pop()];

    return {
      gameId: 'romi',
      phase: 'MELD_OR_DISCARD', // DRAW | MELD_OR_DISCARD | GAME_OVER
      seats,
      turnIdx: startIdx,
      openPoints,
      winPoints,
      deck,
      discard,
      tableMelds: [], // { id, ownerName, kind, cards }
      turnOpenPoints: 0,
      winnerName: null,
      message: `${seats[startIdx]?.name} kezd (${handSize + 1} lap)! Rakhatsz le (min. ${openPoints} pont) vagy dobj 1 lapot.`
    };
  },

  onAction(room, player, action, events) {
    const st = room.gameState;
    if (st.phase === 'GAME_OVER') return false;
    const seat = st.seats[st.turnIdx];
    if (!seat || player.teamId !== seat.id) return false;

    if (st.phase === 'DRAW') {
      if (action.type === 'draw_stock') {
        if (!st.deck.length && st.discard.length > 1) {
          const top = st.discard.pop();
          st.deck = shuffleArray(st.discard);
          st.discard = [top];
        }
        if (st.deck.length) seat.hand.push(st.deck.pop());
        st.phase = 'MELD_OR_DISCARD';
        st.turnOpenPoints = 0;
        seat.lastAction = '📥 Húzott';
        soundEv(events, 'card_deal');
        return true;
      }
      if (action.type === 'draw_discard' && st.discard.length) {
        seat.hand.push(st.discard.pop());
        st.phase = 'MELD_OR_DISCARD';
        st.turnOpenPoints = 0;
        seat.lastAction = '♻️ Felvett';
        soundEv(events, 'card_deal');
        return true;
      }
      return false;
    }

    if (st.phase === 'MELD_OR_DISCARD') {
      if (action.type === 'lay_meld') {
        const ids = Array.isArray(action.cardIds) ? action.cardIds : [];
        const selected = ids.map(id => seat.hand.find(c => c.id === id)).filter(Boolean);
        if (selected.length !== ids.length || selected.length < 3) return false;

        const res = validateRummyMeld(selected);
        if (!res.valid) {
          soundEv(events, 'wrong');
          st.message = 'Érvénytelen sorozat vagy terc!';
          return true;
        }
        if (!seat.hasOpened && (st.turnOpenPoints + res.points) < 51 && !action.allowAccumulate) {
          soundEv(events, 'wrong');
          st.message = `Első lerakáshoz minimum 51 pont kell! (Ez ${res.points} pont)`;
          return true;
        }

        // Remove from hand, place on table
        seat.hand = seat.hand.filter(c => !ids.includes(c.id));
        st.tableMelds.push({
          id: 'm_' + Date.now() + Math.random().toString(36).slice(2, 5),
          ownerName: seat.name,
          kind: res.kind,
          cards: res.ordered
        });
        st.turnOpenPoints += res.points;
        if (st.turnOpenPoints >= (st.openPoints || 51)) seat.hasOpened = true;
        seat.lastAction = `🃏 Lerakott (${res.points})`;
        soundEv(events, 'card_deal');
        st.message = `${seat.name} lerakott egy ${res.kind === 'SET' ? 'tercet' : 'sort'} (${res.points} pt)!`;
        return true;
      }

      if (action.type === 'lay_off' && seat.hasOpened) {
        const card = seat.hand.find(c => c.id === action.cardId);
        const meld = st.tableMelds.find(m => m.id === action.meldId);
        if (!card || !meld) return false;
        const res = validateRummyMeld([...meld.cards, card]);
        if (!res.valid) {
          soundEv(events, 'wrong');
          return false;
        }
        seat.hand = seat.hand.filter(c => c.id !== card.id);
        meld.cards = res.ordered;
        soundEv(events, 'card_deal');
        return true;
      }

      if (action.type === 'discard') {
        const minOpen = st.openPoints || 51;
        if (!seat.hasOpened && st.turnOpenPoints > 0 && st.turnOpenPoints < minOpen) {
          soundEv(events, 'wrong');
          st.message = `Az első lerakásnak el kell érnie a(z) ${minOpen} pontot!`;
          return true;
        }
        const card = seat.hand.find(c => c.id === action.cardId);
        if (!card) return false;
        seat.hand = seat.hand.filter(c => c.id !== card.id);
        st.discard.push(card);
        seat.lastAction = `📤 Dobott (${card.isJoker ? '★' : card.rank + card.suit})`;
        st.nextBotAt = Date.now() + 1450;
        soundEv(events, 'card_slide');

        if (seat.hand.length === 0) {
          st.phase = 'GAME_OVER';
          st.winnerName = seat.name;
          st.message = `🏆 ${seat.name} KIMENT! Nyert a Römi asztalon!`;
          soundEv(events, 'applause');
          room.awardChampionship('romi', 'Römi', [{ id: seat.id, isTeam: true, points: st.winPoints || 400, label: seat.name }]);
          return true;
        }

        st.turnIdx = (st.turnIdx + 1) % st.seats.length;
        st.phase = 'DRAW';
        st.turnOpenPoints = 0;
        st.message = `${st.seats[st.turnIdx].name} húz egy lapot!`;
        return true;
      }
    }

    return false;
  },

  onBotTick(room, now, events) {
    const st = room.gameState;
    if (st.phase === 'GAME_OVER') return false;
    if (now < (st.nextBotAt || 0)) return false;
    const seat = st.seats[st.turnIdx];
    if (!seat) return false;
    const bot = Array.from(room.players.values()).find(p => p.isBot && p.teamId === seat.id);
    if (!bot) return false;
    st.nextBotAt = now + 1450;

    if (st.phase === 'DRAW') {
      this.onAction(room, bot, { type: 'draw_stock' }, events);
      return true;
    }
    if (st.phase === 'MELD_OR_DISCARD' && seat.hand.length) {
      const discardCard = seat.hand[seat.hand.length - 1];
      this.onAction(room, bot, { type: 'discard', cardId: discardCard.id }, events);
      return true;
    }
    return false;
  },

  onForceNext(room) {
    const st = room.gameState;
    st.turnIdx = (st.turnIdx + 1) % st.seats.length;
    st.phase = 'DRAW';
  },

  getPublicState(room) {
    const st = room.gameState;
    return {
      gameId: 'romi',
      phase: st.phase,
      seats: st.seats.map(s => ({ id: s.id, name: s.name, color: s.color, count: s.hand.length, hasOpened: s.hasOpened, lastAction: s.lastAction || null })),
      turnSeatId: st.seats[st.turnIdx]?.id || null,
      openPoints: st.openPoints || 51,
      stockCount: st.deck.length,
      topDiscard: st.discard[st.discard.length - 1] || null,
      tableMelds: st.tableMelds,
      winnerName: st.winnerName,
      message: st.message
    };
  },

  getPrivateState(room, player) {
    const st = room.gameState;
    const seat = st.seats.find(s => s.id === player.teamId);
    return {
      isMyTurn: st.seats[st.turnIdx]?.id === player.teamId,
      phase: st.phase,
      hand: seat?.hand || [],
      hasOpened: seat?.hasOpened || false,
      turnOpenPoints: st.turnOpenPoints
    };
  }
};

// ============================================================================
// 8. UNO – KÁOSZ & CSAPATMÓD
// ============================================================================
const UNO_COLORS = ['red', 'blue', 'green', 'yellow'];

function buildUnoDeck(wildFreq = 'NORMAL') {
  const deck = [];
  let uid = 1;
  for (const color of UNO_COLORS) {
    deck.push({ id: `u_${uid++}`, color, value: '0' });
    for (let n = 1; n <= 9; n++) {
      deck.push({ id: `u_${uid++}`, color, value: String(n) });
      deck.push({ id: `u_${uid++}`, color, value: String(n) });
    }
    for (const sp of ['SKIP', 'REV', '+2']) {
      deck.push({ id: `u_${uid++}`, color, value: sp });
      deck.push({ id: `u_${uid++}`, color, value: sp });
    }
  }
  const wildCount = wildFreq === 'DOUBLE' ? 8 : 4;
  for (let i = 0; i < wildCount; i++) {
    deck.push({ id: `u_${uid++}`, color: 'wild', value: 'WILD' });
    deck.push({ id: `u_${uid++}`, color: 'wild', value: '+4' });
  }
  return shuffleArray(deck);
}

const uno = {
  init(room, options = {}) {
    const startHand = Math.max(5, Math.min(9, Number(options.startHand) || 7));
    const allowStacking = options.allowStacking !== false;
    const unoPenalty = Number(options.unoPenalty) === 4 ? 4 : 2;
    const wildFreq = options.wildFreq === 'DOUBLE' ? 'DOUBLE' : 'NORMAL';
    const winPoints = Number(options.winPoints) || 400;
    const list = Array.from(room.players.values());
    const teamMode = list.length >= 9;
    const seats = list.slice(0, 12).map((p, idx) => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      color: ['#EF4444', '#3B82F6', '#22C55E', '#F59E0B'][idx % 4],
      teamGroup: teamMode ? idx % 4 : idx,
      isBot: p.isBot,
      hand: [],
      saidUno: false
    }));
    const deck = buildUnoDeck(wildFreq);
    seats.forEach(s => { for (let i = 0; i < startHand; i++) s.hand.push(deck.pop()); });
    let first = deck.pop();
    while (first.color === 'wild') {
      deck.unshift(first);
      first = deck.pop();
    }

    return {
      gameId: 'uno',
      phase: 'PLAY', // PLAY | GAME_OVER
      seats,
      teamMode,
      turnIdx: 0,
      direction: 1,
      allowStacking,
      unoPenalty,
      winPoints,
      deck,
      discard: [first],
      activeColor: first.color,
      pendingDraw: 0,
      vulnerableUnoId: null,
      lastEffect: null,
      message: `${seats[0]?.name} kezd!`
    };
  },

  drawCards(st, seat, count) {
    for (let i = 0; i < count; i++) {
      if (!st.deck.length && st.discard.length > 1) {
        const top = st.discard.pop();
        st.deck = shuffleArray(st.discard);
        st.discard = [top];
      }
      if (!st.deck.length) {
        st.deck = buildUnoDeck('NORMAL');
      }
      if (st.deck.length) seat.hand.push(st.deck.pop());
    }
    seat.saidUno = false;
  },

  canPlay(st, card) {
    const top = st.discard[st.discard.length - 1];
    if (st.pendingDraw > 0) {
      if (st.allowStacking === false) return false;
      if (top.value === '+2' && (card.value === '+2' || card.value === '+4')) return true;
      if (top.value === '+4' && card.value === '+4') return true;
      return false;
    }
    return card.color === 'wild' || card.color === st.activeColor || card.value === top.value;
  },

  advance(st, steps = 1) {
    const n = st.seats.length;
    st.turnIdx = ((st.turnIdx + st.direction * steps) % n + n) % n;
    st.message = `${st.seats[st.turnIdx].name} jön!`;
  },

  onAction(room, player, action, events) {
    const st = room.gameState;
    if (st.phase === 'GAME_OVER') return false;
    const mySeat = st.seats.find(s => s.id === player.id);
    if (!mySeat) return false;

    if (action.type === 'say_uno') {
      if (mySeat.hand.length <= 2) {
        mySeat.saidUno = true;
        mySeat.lastAction = '🔥 UNO!';
        if (st.vulnerableUnoId === mySeat.id) st.vulnerableUnoId = null;
        soundEv(events, 'correct');
        st.message = `🔥 ${mySeat.name}: UNO!!`;
        return true;
      }
      return false;
    }

    if (action.type === 'catch_uno' && st.vulnerableUnoId && st.vulnerableUnoId !== mySeat.id) {
      const target = st.seats.find(s => s.id === st.vulnerableUnoId);
      if (target) {
        const pen = st.unoPenalty || 2;
        this.drawCards(st, target, pen);
        st.vulnerableUnoId = null;
        soundEv(events, 'wrong');
        st.message = `🚨 ${mySeat.name} lebuktatta ${target.name}-t! (+${pen} büntetőlap)`;
        return true;
      }
    }

    const current = st.seats[st.turnIdx];
    if (!current || current.id !== player.id) return false;

    if (action.type === 'draw_card') {
      const count = st.pendingDraw > 0 ? st.pendingDraw : 1;
      this.drawCards(st, current, count);
      current.lastAction = `📥 Húzott (+${count})`;
      st.pendingDraw = 0;
      st.lastEffect = null;
      st.nextBotAt = Date.now() + 1100;
      soundEv(events, 'card_slide');
      this.advance(st, 1);
      return true;
    }

    if (action.type === 'play_card') {
      const card = current.hand.find(c => c.id === action.cardId);
      if (!card || !this.canPlay(st, card)) return false;

      current.hand = current.hand.filter(c => c.id !== card.id);
      st.discard.push(card);
      st.activeColor = card.color === 'wild' ? (UNO_COLORS.includes(action.chosenColor) ? action.chosenColor : 'red') : card.color;
      st.vulnerableUnoId = null;
      st.nextBotAt = Date.now() + 1400;
      soundEv(events, 'card_slide');

      if (card.value === '+2') current.lastAction = '🃏 +2!';
      else if (card.value === '+4') current.lastAction = '🌈 +4!';
      else if (card.value === 'SKIP') current.lastAction = '🚫 Kimarad!';
      else if (card.value === 'REV') current.lastAction = '🔄 Fordít!';
      else if (card.value === 'WILD') current.lastAction = '🌈 Színváltás';
      else current.lastAction = `🃏 ${card.value}`;

      if (current.hand.length === 1 && !current.saidUno) {
        st.vulnerableUnoId = current.id;
      }

      if (current.hand.length === 0) {
        st.phase = 'GAME_OVER';
        st.message = `🏆 ${current.name} lerakta az utolsó lapját!`;
        soundEv(events, 'applause');
        room.awardChampionship('uno', 'UNO', [{ id: current.id, isTeam: false, points: st.winPoints || 400, label: current.name }]);
        return true;
      }

      let steps = 1;
      if (card.value === 'REV') {
        if (st.seats.length === 2) steps = 2;
        else st.direction *= -1;
        st.lastEffect = 'REV';
      } else if (card.value === 'SKIP') {
        steps = 2;
        st.lastEffect = 'SKIP';
      } else if (card.value === '+2') {
        st.pendingDraw += 2;
        st.lastEffect = '+2';
        soundEv(events, 'check_tap');
      } else if (card.value === '+4') {
        st.pendingDraw += 4;
        st.lastEffect = '+4';
        soundEv(events, 'check_tap');
      } else {
        st.lastEffect = null;
      }

      this.advance(st, steps);
      return true;
    }

    return false;
  },

  onBotTick(room, now, events) {
    const st = room.gameState;
    if (st.phase === 'GAME_OVER') return false;
    if (now < (st.nextBotAt || 0)) return false;
    const cur = st.seats[st.turnIdx];
    if (!cur?.isBot) return false;
    st.nextBotAt = now + 1400;
    const playable = cur.hand.find(c => this.canPlay(st, c));
    if (playable) {
      if (cur.hand.length === 2) cur.saidUno = true;
      // Pick the most frequent color in bot's hand for Wild cards
      const counts = { red: 0, blue: 0, green: 0, yellow: 0 };
      for (const c of cur.hand) {
        if (c.color in counts) counts[c.color]++;
      }
      const bestColor = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
      this.onAction(room, { id: cur.id }, { type: 'play_card', cardId: playable.id, chosenColor: bestColor }, events);
    } else {
      this.onAction(room, { id: cur.id }, { type: 'draw_card' }, events);
    }
    return true;
  },

  onForceNext(room) {
    this.advance(room.gameState, 1);
  },

  getPublicState(room) {
    const st = room.gameState;
    return {
      gameId: 'uno',
      phase: st.phase,
      seats: st.seats.map(s => ({ id: s.id, name: s.name, avatar: s.avatar, color: s.color, count: s.hand.length, teamGroup: s.teamGroup, lastAction: s.lastAction || null })),
      turnSeatId: st.seats[st.turnIdx]?.id || null,
      direction: st.direction,
      topCard: st.discard[st.discard.length - 1],
      activeColor: st.activeColor,
      pendingDraw: st.pendingDraw,
      vulnerableUnoId: st.vulnerableUnoId,
      lastEffect: st.lastEffect,
      message: st.message
    };
  },

  getPrivateState(room, player) {
    const st = room.gameState;
    const seat = st.seats.find(s => s.id === player.id);
    const isMyTurn = st.seats[st.turnIdx]?.id === player.id;
    return {
      isMyTurn,
      hand: (seat?.hand || []).map(c => ({ ...c, playable: isMyTurn && this.canPlay(st, c) })),
      canSayUno: (seat?.hand?.length || 99) <= 2 && !seat?.saidUno,
      canCatchUno: Boolean(st.vulnerableUnoId && st.vulnerableUnoId !== player.id),
      pendingDraw: st.pendingDraw
    };
  }
};

// ============================================================================
// 9. TEXAS HOLD'EM PÓKER
// ============================================================================
function buildPokerDeck() {
  const deck = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ suit, rank, val: rankVal(rank) });
    }
  }
  return shuffleArray(deck);
}

function eval5(cards) {
  const vals = cards.map(c => c.val).sort((a, b) => b - a);
  const suits = cards.map(c => c.suit);
  const isFlush = suits.every(s => s === suits[0]);
  const counts = {};
  vals.forEach(v => { counts[v] = (counts[v] || 0) + 1; });
  const groups = Object.entries(counts)
    .map(([v, c]) => ({ v: Number(v), c }))
    .sort((a, b) => b.c - a.c || b.v - a.v);

  let isStraight = false;
  let straightHigh = vals[0];
  const uniq = [...new Set(vals)];
  if (uniq.length === 5) {
    if (uniq[0] - uniq[4] === 4) { isStraight = true; straightHigh = uniq[0]; }
    else if (uniq[0] === 14 && uniq[1] === 5 && uniq[4] === 2) { isStraight = true; straightHigh = 5; }
  }

  if (isFlush && isStraight) {
    return { score: [straightHigh === 14 ? 9 : 8, straightHigh], name: straightHigh === 14 ? 'Royal Flöss' : 'Színsor' };
  }
  if (groups[0].c === 4) return { score: [7, groups[0].v, groups[1].v], name: 'Póker' };
  if (groups[0].c === 3 && groups[1].c === 2) return { score: [6, groups[0].v, groups[1].v], name: 'Full House' };
  if (isFlush) return { score: [5, ...vals], name: 'Flöss' };
  if (isStraight) return { score: [4, straightHigh], name: 'Sor' };
  if (groups[0].c === 3) return { score: [3, groups[0].v, groups[1].v, groups[2].v], name: 'Drill' };
  if (groups[0].c === 2 && groups[1].c === 2) return { score: [2, groups[0].v, groups[1].v, groups[2].v], name: 'Két pár' };
  if (groups[0].c === 2) return { score: [1, groups[0].v, ...groups.slice(1).map(g => g.v)], name: 'Egy pár' };
  return { score: [0, ...vals], name: 'Magas lap' };
}

function eval7(cards) {
  let best = null;
  const n = cards.length;
  for (let a = 0; a < n; a++) {
    for (let b = a + 1; b < n; b++) {
      for (let c = b + 1; c < n; c++) {
        for (let d = c + 1; d < n; d++) {
          for (let e = d + 1; e < n; e++) {
            const res = eval5([cards[a], cards[b], cards[c], cards[d], cards[e]]);
            if (!best || cmpScore(res.score, best.score) > 0) best = res;
          }
        }
      }
    }
  }
  return best;
}

function cmpScore(a, b) {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const diff = (a[i] || 0) - (b[i] || 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

const poker = {
  init(room, options = {}) {
    const startChips = Number(options.startChips) || 10000;
    const bigBlind = Number(options.bigBlind) || 200;
    const seats = Array.from(room.players.values()).slice(0, 9).map(p => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      isBot: p.isBot,
      chips: startChips,
      hand: [],
      bet: 0,
      folded: false,
      allIn: false,
      acted: false,
      lastAction: ''
    }));
    const st = {
      gameId: 'poker',
      phase: 'PREFLOP', // PREFLOP | FLOP | TURN | RIVER | SHOWDOWN | GAME_OVER
      seats,
      dealerIdx: 0,
      sbIdx: 0,
      bbIdx: 0,
      turnIdx: 0,
      deck: [],
      community: [],
      pot: 0,
      currentBet: 0,
      smallBlind: Math.round(bigBlind / 2),
      bigBlind,
      maxHands: options.maxHands !== undefined ? Number(options.maxHands) : 10,
      handNumber: 0,
      blindEscalation: options.blindEscalation !== false,
      winPoints: Number(options.winPoints) || 500,
      showdownInfo: null,
      nextHandAt: null,
      nextBotAt: 0,
      message: ''
    };
    this.startHand(st);
    return st;
  },

  startHand(st) {
    st.handNumber = (st.handNumber || 0) + 1;
    const alive = st.seats.filter(s => s.chips > 0);
    if (alive.length <= 1 || (st.maxHands > 0 && st.handNumber > st.maxHands)) {
      const ranked = alive.slice().sort((a, b) => b.chips - a.chips);
      st.phase = 'GAME_OVER';
      st.message = `🏆 ${ranked[0]?.name || 'Győztes'} nyerte a pókerasztalt (${ranked[0]?.chips?.toLocaleString('hu-HU') || 0} zseton)!`;
      return;
    }
    if (st.blindEscalation && st.handNumber > 1 && (st.handNumber - 1) % 3 === 0) {
      st.bigBlind *= 2;
      st.smallBlind *= 2;
    }
    st.deck = buildPokerDeck();
    st.community = [];
    st.pot = 0;
    st.currentBet = st.bigBlind;
    st.showdownInfo = null;
    st.phase = 'PREFLOP';
    st.seats.forEach(s => {
      s.hand = s.chips > 0 ? [st.deck.pop(), st.deck.pop()] : [];
      s.bet = 0;
      s.folded = s.chips <= 0;
      s.allIn = false;
      s.acted = false;
      s.lastAction = '';
    });

    const n = st.seats.length;
    const sbIdx = n === 2 ? st.dealerIdx : (st.dealerIdx + 1) % n;
    const bbIdx = (sbIdx + 1) % n;
    st.sbIdx = sbIdx;
    st.bbIdx = bbIdx;
    this.postBlind(st, sbIdx, st.smallBlind, `KIS VAK ${st.smallBlind}`);
    this.postBlind(st, bbIdx, st.bigBlind, `NAGY VAK ${st.bigBlind}`);
    st.turnIdx = (bbIdx + 1) % n;
    this.skipInactive(st);
    st.nextBotAt = Date.now() + 1100;
    st.message = `${st.handNumber}. leosztás • Vakok: ${st.smallBlind}/${st.bigBlind} • ${st.seats[st.turnIdx]?.name || ''} következik`;
  },

  postBlind(st, idx, amt, lbl = '') {
    const s = st.seats[idx];
    if (!s || s.chips <= 0) return;
    const paid = Math.max(0, Math.min(s.chips, amt));
    s.chips -= paid;
    s.bet += paid;
    st.pot += paid;
    if (s.chips === 0) s.allIn = true;
    if (lbl) s.lastAction = s.allIn ? 'ALL-IN' : lbl;
  },

  skipInactive(st) {
    let guard = 0;
    while ((st.seats[st.turnIdx].folded || st.seats[st.turnIdx].allIn) && guard < st.seats.length) {
      st.turnIdx = (st.turnIdx + 1) % st.seats.length;
      guard++;
    }
  },

  onAction(room, player, action, events) {
    const st = room.gameState;
    if (st.phase === 'SHOWDOWN' || st.phase === 'GAME_OVER') return false;
    const seat = st.seats[st.turnIdx];
    if (!seat || seat.id !== player.id) return false;

    if (action.type === 'fold') {
      seat.folded = true;
      seat.acted = true;
      seat.lastAction = 'DOBÁS';
      st.message = `💨 ${seat.name} dobott`;
      soundEv(events, 'card_slide');
    } else if (action.type === 'check_call') {
      const toCall = Math.max(0, st.currentBet - seat.bet);
      const paid = Math.min(seat.chips, toCall);
      seat.chips -= paid;
      seat.bet += paid;
      st.pot += paid;
      if (seat.chips === 0) seat.allIn = true;
      seat.acted = true;
      if (toCall === 0) {
        seat.lastAction = 'PASSZ';
        st.message = `✋ ${seat.name} passzolt (Check)`;
        soundEv(events, 'check_tap');
      } else {
        seat.lastAction = seat.allIn ? 'ALL-IN' : `TARTÁS ${seat.bet}`;
        st.message = seat.allIn ? `🔥 ${seat.name} ALL-IN (${seat.bet})!` : `🪙 ${seat.name} tartotta (${paid})`;
        soundEv(events, 'chip');
      }
    } else if (action.type === 'raise') {
      const targetBet = Math.max(st.currentBet + st.bigBlind, Number(action.amount) || (st.currentBet + st.bigBlind));
      const needed = Math.min(seat.chips, Math.max(0, targetBet - seat.bet));
      seat.chips -= needed;
      seat.bet += needed;
      st.pot += needed;
      if (seat.bet > st.currentBet) {
        st.currentBet = seat.bet;
        st.seats.forEach(s => { if (s.id !== seat.id && !s.folded && !s.allIn) s.acted = false; });
      }
      if (seat.chips === 0) seat.allIn = true;
      seat.acted = true;
      seat.lastAction = seat.allIn ? 'ALL-IN' : `EMELÉS ${seat.bet}`;
      st.message = seat.allIn ? `🔥 ${seat.name} ALL-IN (${seat.bet})!` : `⬆️ ${seat.name} emelt: ${seat.bet}`;
      soundEv(events, 'chip');
    } else {
      return false;
    }

    st.nextBotAt = Date.now() + 1250;

    const active = st.seats.filter(s => !s.folded);
    if (active.length === 1) {
      active[0].chips += st.pot;
      st.phase = 'SHOWDOWN';
      st.showdownInfo = {
        winnerId: active[0].id,
        winnerName: active[0].name,
        handName: 'Mindenki dobott',
        pot: st.pot,
        winnerHand: active[0].hand,
        community: st.community.slice(),
        participants: [],
        ts: Date.now()
      };
      st.message = `🏆 ${active[0].name} vitte a kasszát (${st.pot.toLocaleString('hu-HU')} zseton)!`;
      st.nextHandAt = Date.now() + 4200;
      soundEv(events, 'applause');
      return true;
    }

    const allDone = active.every(s => (s.acted && s.bet === st.currentBet) || s.allIn);
    if (allDone) {
      this.advanceStreet(room, st, events);
    } else {
      st.turnIdx = (st.turnIdx + 1) % st.seats.length;
      this.skipInactive(st);
    }
    return true;
  },

  advanceStreet(room, st, events) {
    st.seats.forEach(s => {
      s.bet = 0;
      s.acted = false;
      if (!s.folded && !s.allIn) s.lastAction = '';
    });
    st.currentBet = 0;
    st.nextBotAt = Date.now() + 1150;
    if (st.phase === 'PREFLOP') {
      st.community.push(st.deck.pop(), st.deck.pop(), st.deck.pop());
      st.phase = 'FLOP';
      st.message = '🃏 FLOP kiosztva!';
      soundEv(events, 'card_slide');
    } else if (st.phase === 'FLOP') {
      st.community.push(st.deck.pop());
      st.phase = 'TURN';
      st.message = '🃏 TURN kiosztva!';
      soundEv(events, 'card_slide');
    } else if (st.phase === 'TURN') {
      st.community.push(st.deck.pop());
      st.phase = 'RIVER';
      st.message = '🃏 RIVER kiosztva!';
      soundEv(events, 'card_slide');
    } else {
      // Showdown
      const active = st.seats.filter(s => !s.folded);
      const evals = active.map(s => ({ seat: s, ev: eval7([...s.hand, ...st.community]) }));
      let best = evals[0];
      for (let i = 1; i < evals.length; i++) {
        if (cmpScore(evals[i].ev.score, best.ev.score) > 0) {
          best = evals[i];
        }
      }
      best.seat.chips += st.pot;
      st.phase = 'SHOWDOWN';
      st.showdownInfo = {
        winnerId: best.seat.id,
        winnerName: best.seat.name,
        handName: best.ev.name,
        pot: st.pot,
        winnerHand: best.seat.hand,
        community: st.community.slice(),
        participants: evals.map(x => ({
          id: x.seat.id,
          name: x.seat.name,
          hand: x.seat.hand,
          handName: x.ev.name,
          isWinner: x.seat.id === best.seat.id
        })),
        ts: Date.now()
      };
      st.nextHandAt = Date.now() + 6500;
      st.message = `🏆 ${best.seat.name} nyert (${best.ev.name}) — ${st.pot.toLocaleString('hu-HU')} zseton!`;
      soundEv(events, 'applause');
      return;
    }
    st.turnIdx = (st.dealerIdx + 1) % st.seats.length;
    this.skipInactive(st);
  },

  onTick(room, _dt, events) {
    const st = room.gameState;
    if (st.phase === 'SHOWDOWN' && st.nextHandAt && Date.now() >= st.nextHandAt) {
      st.nextHandAt = null;
      st.dealerIdx = (st.dealerIdx + 1) % st.seats.length;
      this.startHand(st);
      if (st.phase === 'GAME_OVER') {
        const ranked = st.seats.slice().sort((a, b) => b.chips - a.chips);
        room.awardChampionship('poker', "Texas Hold'em Póker", ranked.map((s, i) => ({
          id: s.id, isTeam: false, points: Math.max(100, 600 - i * 150), label: s.name
        })));
        soundEv(events, 'applause');
      }
      return true;
    }
    return false;
  },

  onBotTick(room, now, events) {
    const st = room.gameState;
    if (st.phase === 'SHOWDOWN' || st.phase === 'GAME_OVER') return false;
    if (now < (st.nextBotAt || 0)) return false;
    const seat = st.seats[st.turnIdx];
    if (!seat?.isBot) return false;
    st.nextBotAt = now + 1350;
    const toCall = Math.max(0, st.currentBet - seat.bet);
    let strength = 0; // 0=weak, 1=playable, 2=strong, 3=monster
    if (st.community.length >= 3 && seat.hand.length === 2) {
      const ev = eval7([...seat.hand, ...st.community]);
      const cat = ev.score[0] || 0;
      strength = cat >= 3 ? 3 : cat >= 1 ? 2 : 0;
    } else if (seat.hand.length === 2) {
      const [a, b] = seat.hand;
      const r1 = rankVal(a.rank) || 0;
      const r2 = rankVal(b.rank) || 0;
      if (r1 === r2 && r1 >= 9) strength = 3;
      else if (r1 === r2 || (Math.max(r1, r2) >= 12 && Math.min(r1, r2) >= 9)) strength = 2;
      else if (a.suit === b.suit || Math.max(r1, r2) >= 11) strength = 1;
    }

    if (toCall === 0) {
      if ((strength >= 2 && Math.random() < 0.55) || (strength === 1 && Math.random() < 0.18)) {
        const amt = st.currentBet + st.bigBlind * (strength >= 3 ? 2 : 1);
        this.onAction(room, { id: seat.id }, { type: 'raise', amount: amt }, events);
      } else {
        this.onAction(room, { id: seat.id }, { type: 'check_call' }, events);
      }
    } else if (toCall > seat.chips * 0.55 && strength === 0) {
      this.onAction(room, { id: seat.id }, { type: 'fold' }, events);
    } else if (toCall > st.bigBlind * 2 && strength === 0 && Math.random() < 0.75) {
      this.onAction(room, { id: seat.id }, { type: 'fold' }, events);
    } else if (strength >= 3 && st.currentBet < st.bigBlind * 4 && Math.random() < 0.45) {
      this.onAction(room, { id: seat.id }, { type: 'raise', amount: st.currentBet + st.bigBlind }, events);
    } else {
      this.onAction(room, { id: seat.id }, { type: 'check_call' }, events);
    }
    return true;
  },

  onForceNext(room, events) {
    const st = room.gameState;
    if (st.phase === 'SHOWDOWN') {
      st.nextHandAt = Date.now();
      this.onTick(room, 0, events);
    }
  },

  getPublicState(room) {
    const st = room.gameState;
    return {
      gameId: 'poker',
      phase: st.phase,
      handNumber: st.handNumber,
      maxHands: st.maxHands,
      smallBlind: st.smallBlind,
      bigBlind: st.bigBlind,
      seats: st.seats.map((s, idx) => ({
        id: s.id,
        name: s.name,
        avatar: s.avatar,
        isBot: Boolean(s.isBot),
        chips: s.chips,
        bet: s.bet,
        folded: s.folded,
        allIn: s.allIn,
        isDealer: idx === st.dealerIdx,
        isSB: idx === st.sbIdx,
        isBB: idx === st.bbIdx,
        lastAction: s.lastAction || '',
        hand: st.phase === 'SHOWDOWN' && !s.folded ? s.hand : null
      })),
      turnSeatId: st.seats[st.turnIdx]?.id || null,
      community: st.community,
      pot: st.pot,
      currentBet: st.currentBet,
      showdownInfo: st.showdownInfo,
      message: st.message
    };
  },

  getPrivateState(room, player) {
    const st = room.gameState;
    const seat = st.seats.find(s => s.id === player.id);
    const toCall = seat ? Math.max(0, st.currentBet - seat.bet) : 0;
    return {
      isMyTurn: st.seats[st.turnIdx]?.id === player.id && st.phase !== 'SHOWDOWN',
      hand: seat?.hand || [],
      chips: seat?.chips || 0,
      toCall,
      minRaise: st.currentBet + st.bigBlind
    };
  }
};

module.exports = {
  monopoly,
  romi,
  uno,
  poker
};
