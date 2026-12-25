const { PoolManager } = require('./datasets');

const TEAM_COLORS = ['#EF4444', '#3B82F6', '#22C55E', '#F59E0B', '#A855F7'];
const CLAN_DEFS = [
  { id: 'clan_red', name: 'Piros Sasok', color: '#EF4444' },
  { id: 'clan_blue', name: 'Kék Farkasok', color: '#3B82F6' },
  { id: 'clan_green', name: 'Zöld Sárkányok', color: '#22C55E' },
  { id: 'clan_yellow', name: 'Arany Oroszlánok', color: '#F59E0B' }
];

const BOT_PROFILES = [
  { name: 'Pezsgő Peti', color: '#F59E0B', emoji: '🥂' },
  { name: 'Malac Marci', color: '#EC4899', emoji: '🐷' },
  { name: 'Tűzijáték Timi', color: '#06B6D4', emoji: '🎆' }
];

function makeBotAvatar(emoji, bg) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="24" fill="#0F172A"/><circle cx="60" cy="60" r="46" fill="${bg}" fill-opacity="0.22" stroke="${bg}" stroke-width="4"/><text x="60" y="76" text-anchor="middle" font-size="52">${emoji}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

class RoomManager {
  constructor(code, displayMode = 'TV_AND_PHONE') {
    this.code = code;
    this.displayMode = displayMode; // 'TV_AND_PHONE' | 'PHONE_ONLY'
    this.hostSocketId = null;
    this.adminSocketIds = new Set();
    this.gmPlayerId = null;
    this.players = new Map(); // playerId -> player
    this.tokenToId = new Map(); // token -> playerId
    this.teams = [];
    this.mode = 'INDIVIDUAL'; // 'INDIVIDUAL' | 'PAIRS' | 'CLANS'
    this.teamGroupingMode = 'AUTO'; // 'AUTO' | 'INDIVIDUAL' | 'PAIRS' | 'TEAMS_2' | 'TEAMS_3' | 'TEAMS_4' | 'CUSTOM'
    this.manualTeamMap = new Map(); // playerId -> teamId
    this.paused = false;
    this.botsEnabled = false;
    this.activeGameId = null;
    this.gameState = null;
    this.history = [];
    this.pools = new PoolManager();
    this.createdAt = Date.now();
    this.lastActivity = Date.now();
  }

  touch() {
    this.lastActivity = Date.now();
  }

  addOrReconnectPlayer({ socketId, token, name, avatarDataUrl }) {
    this.touch();
    if (token && this.tokenToId.has(token)) {
      const existingId = this.tokenToId.get(token);
      const existing = this.players.get(existingId);
      if (existing) {
        existing.socketId = socketId;
        existing.connected = true;
        if (name) existing.name = String(name).trim().slice(0, 20) || existing.name;
        if (avatarDataUrl) existing.avatar = avatarDataUrl;
        this.recalculateGroups();
        return existing;
      }
    }

    const id = 'p_' + Math.random().toString(36).slice(2, 10);
    const cleanToken = token || ('t_' + Math.random().toString(36).slice(2, 12));
    const player = {
      id,
      socketId,
      token: cleanToken,
      name: String(name || 'Játékos').trim().slice(0, 20) || 'Játékos',
      avatar: avatarDataUrl || makeBotAvatar('🎭', '#06B6D4'),
      score: 0,
      teamId: id,
      connected: true,
      isBot: false
    };

    this.players.set(id, player);
    this.tokenToId.set(cleanToken, id);
    if (!this.gmPlayerId) this.gmPlayerId = id;
    this.recalculateGroups();
    return player;
  }

  markDisconnected(socketId) {
    for (const p of this.players.values()) {
      if (p.socketId === socketId) {
        p.connected = false;
        p.socketId = null;
        return p;
      }
    }
    return null;
  }

  removePlayer(playerId) {
    const p = this.players.get(playerId);
    if (!p) return;
    this.players.delete(playerId);
    if (p.token) this.tokenToId.delete(p.token);
    if (this.gmPlayerId === playerId) {
      const nextHuman = Array.from(this.players.values()).find(x => !x.isBot && x.connected)
        || Array.from(this.players.values()).find(x => !x.isBot);
      this.gmPlayerId = nextHuman ? nextHuman.id : null;
    }
    this.recalculateGroups();
  }

  getPlayerBySocket(socketId) {
    for (const p of this.players.values()) {
      if (p.socketId === socketId) return p;
    }
    return null;
  }

  syncBots(targetMin = 4) {
    // Remove existing bots first if disabled
    if (!this.botsEnabled) {
      for (const [id, p] of this.players.entries()) {
        if (p.isBot) this.players.delete(id);
      }
      this.recalculateGroups();
      return;
    }
    const humans = Array.from(this.players.values()).filter(p => !p.isBot);
    const currentBots = Array.from(this.players.values()).filter(p => p.isBot);
    const needed = Math.max(0, targetMin - humans.length);
    if (currentBots.length > needed) {
      for (let i = needed; i < currentBots.length; i++) {
        this.players.delete(currentBots[i].id);
      }
    } else if (currentBots.length < needed) {
      for (let i = currentBots.length; i < needed; i++) {
        const prof = BOT_PROFILES[i % BOT_PROFILES.length];
        const botId = `bot_${i + 1}`;
        this.players.set(botId, {
          id: botId,
          socketId: null,
          token: botId,
          name: prof.name,
          avatar: makeBotAvatar(prof.emoji, prof.color),
          score: 0,
          teamId: botId,
          connected: true,
          isBot: true
        });
      }
    }
    this.recalculateGroups();
  }

  addSingleBot() {
    const existing = Array.from(this.players.values()).filter(p => p.isBot);
    const idx = existing.length;
    const prof = BOT_PROFILES[idx % BOT_PROFILES.length];
    const botId = `bot_${Date.now().toString(36).slice(-4)}_${idx + 1}`;
    this.players.set(botId, {
      id: botId,
      socketId: null,
      token: botId,
      name: `${prof.name}${idx >= BOT_PROFILES.length ? ` ${idx + 1}` : ''}`,
      avatar: makeBotAvatar(prof.emoji, prof.color),
      score: 0,
      teamId: botId,
      connected: true,
      isBot: true
    });
    this.botsEnabled = true;
    this.recalculateGroups();
  }

  removeAllBots() {
    for (const [id, p] of this.players.entries()) {
      if (p.isBot) {
        this.players.delete(id);
        this.manualTeamMap.delete(id);
      }
    }
    this.botsEnabled = false;
    this.recalculateGroups();
  }

  shuffleTeams(mode = 'TEAMS_2') {
    const valid = ['AUTO', 'INDIVIDUAL', 'PAIRS', 'TEAMS_2', 'TEAMS_3', 'TEAMS_4'];
    this.teamGroupingMode = valid.includes(mode) ? mode : 'AUTO';
    this.manualTeamMap.clear();
    // Shuffle player insertion order so recalculateGroups assigns randomly
    const entries = Array.from(this.players.entries());
    for (let i = entries.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [entries[i], entries[j]] = [entries[j], entries[i]];
    }
    this.players = new Map(entries);
    this.recalculateGroups();
    // Snapshot into manualTeamMap so admin can tweak individuals afterward
    for (const p of this.players.values()) {
      this.manualTeamMap.set(p.id, p.teamId);
    }
    return { mode: this.mode, teams: this.teams };
  }

  assignPlayerTeam(playerId, targetTeamId) {
    const p = this.players.get(playerId);
    if (!p) return;
    if (this.teamGroupingMode !== 'CUSTOM') {
      // Snapshot current teams first
      for (const pl of this.players.values()) {
        this.manualTeamMap.set(pl.id, pl.teamId);
      }
      this.teamGroupingMode = 'CUSTOM';
    }
    this.manualTeamMap.set(playerId, targetTeamId);
    this.recalculateGroups();
  }

  recalculateGroups() {
    const rawList = Array.from(this.players.values());
    const list = this.teamGroupingMode === 'AUTO'
      ? rawList.sort((a, b) => Number(a.isBot) - Number(b.isBot))
      : rawList;
    const count = list.length;
    this.teams = [];

    if (this.teamGroupingMode === 'CUSTOM') {
      this.mode = 'CLANS';
      const buckets = new Map();
      CLAN_DEFS.forEach(c => buckets.set(c.id, { ...c, members: [], score: 0 }));
      list.forEach((p, idx) => {
        const assigned = this.manualTeamMap.get(p.id) || CLAN_DEFS[idx % 4].id;
        if (!buckets.has(assigned)) {
          buckets.set(assigned, {
            id: assigned,
            name: p.name,
            color: TEAM_COLORS[buckets.size % TEAM_COLORS.length],
            members: [],
            score: 0
          });
        }
        const t = buckets.get(assigned);
        p.teamId = t.id;
        t.members.push(p);
        t.score += p.score;
      });
      this.teams = Array.from(buckets.values()).filter(t => t.members.length > 0);
      return { mode: this.mode, teams: this.teams };
    }

    const useIndividual = this.teamGroupingMode === 'INDIVIDUAL' || (this.teamGroupingMode === 'AUTO' && count <= 5);
    const usePairs = this.teamGroupingMode === 'PAIRS' || (this.teamGroupingMode === 'AUTO' && count > 5 && count <= 10);

    if (useIndividual) {
      this.mode = 'INDIVIDUAL';
      list.forEach((p, idx) => {
        p.teamId = p.id;
        this.teams.push({
          id: p.id,
          name: p.name,
          color: TEAM_COLORS[idx % TEAM_COLORS.length],
          members: [p],
          score: p.score
        });
      });
    } else if (usePairs) {
      this.mode = 'PAIRS';
      const pairCount = Math.ceil(count / 2);
      for (let i = 0; i < pairCount; i++) {
        const members = list.slice(i * 2, i * 2 + 2);
        const teamId = `pair_${i}`;
        members.forEach(m => (m.teamId = teamId));
        this.teams.push({
          id: teamId,
          name: members.map(m => m.name).join(' & '),
          color: TEAM_COLORS[i % TEAM_COLORS.length],
          members,
          score: members.reduce((sum, m) => sum + m.score, 0)
        });
      }
    } else {
      this.mode = 'CLANS';
      const clanCount = this.teamGroupingMode === 'TEAMS_2' ? 2 : (this.teamGroupingMode === 'TEAMS_3' ? 3 : 4);
      CLAN_DEFS.slice(0, clanCount).forEach(c => this.teams.push({ ...c, members: [], score: 0 }));
      list.forEach((p, idx) => {
        const clan = this.teams[idx % clanCount];
        p.teamId = clan.id;
        clan.members.push(p);
        clan.score += p.score;
      });
      this.teams = this.teams.filter(t => t.members.length > 0);
    }

    return { mode: this.mode, teams: this.teams };
  }

  getTeam(teamId) {
    return this.teams.find(t => t.id === teamId) || null;
  }

  /**
   * Aggregates votes for a team.
   * submissions: Map<playerId, { value, ts }>
   * type: 'CHOICE' | 'NUMBER'
   */
  aggregateTeamVotes(teamId, submissions, type = 'CHOICE') {
    const team = this.getTeam(teamId);
    if (!team) return { counts: {}, totalVoted: 0, memberCount: 0, decidedValue: null };

    const memberIds = team.members.map(m => m.id);
    const votes = [];
    for (const id of memberIds) {
      const sub = submissions.get ? submissions.get(id) : submissions[id];
      if (sub !== undefined && sub !== null) {
        votes.push(typeof sub === 'object' && 'value' in sub ? sub : { value: sub, ts: 0 });
      }
    }

    if (!votes.length) {
      return { counts: {}, totalVoted: 0, memberCount: memberIds.length, decidedValue: null };
    }

    if (type === 'NUMBER') {
      const nums = votes.map(v => Number(v.value)).filter(Number.isFinite);
      const avg = nums.length ? Math.round(nums.reduce((a, b) => a + b, 0) / nums.length) : null;
      return { counts: {}, totalVoted: nums.length, memberCount: memberIds.length, decidedValue: avg };
    }

    const counts = {};
    const earliest = {};
    for (const v of votes) {
      const key = String(v.value);
      counts[key] = (counts[key] || 0) + 1;
      if (!(key in earliest) || v.ts < earliest[key]) earliest[key] = v.ts;
    }

    let bestKey = null;
    let bestCount = -1;
    for (const [k, c] of Object.entries(counts)) {
      if (c > bestCount || (c === bestCount && earliest[k] < earliest[bestKey])) {
        bestKey = k;
        bestCount = c;
      }
    }

    return {
      counts,
      totalVoted: votes.length,
      memberCount: memberIds.length,
      decidedValue: bestKey
    };
  }

  awardChampionship(gameId, gameTitle, placements = []) {
    // placements: [{ id, isTeam, points, label }]
    for (const item of placements) {
      if (item.isTeam) {
        const team = this.getTeam(item.id);
        if (team) {
          team.members.forEach(m => { m.score += item.points; });
        }
      } else {
        const p = this.players.get(item.id);
        if (p) p.score += item.points;
      }
    }
    this.recalculateGroups();
    if (placements.length) {
      this.history.unshift({
        gameId,
        gameTitle,
        winnerName: placements[0].label || 'Győztes',
        ts: new Date().toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' })
      });
      if (this.history.length > 15) this.history.length = 15;
    }
  }

  adjustScore(targetId, delta) {
    const p = this.players.get(targetId);
    if (p) {
      p.score = Math.max(0, p.score + Number(delta || 0));
    } else {
      const t = this.getTeam(targetId);
      if (t) t.members.forEach(m => { m.score = Math.max(0, m.score + Number(delta || 0)); });
    }
    this.recalculateGroups();
  }

  serializeLobby() {
    return {
      code: this.code,
      displayMode: this.displayMode,
      mode: this.mode,
      teamGroupingMode: this.teamGroupingMode,
      tvConnected: Boolean(this.hostSocketId),
      adminConnected: this.adminSocketIds.size > 0,
      paused: this.paused,
      botsEnabled: this.botsEnabled,
      gmPlayerId: this.gmPlayerId,
      activeGameId: this.activeGameId,
      history: this.history,
      availableTeams: CLAN_DEFS,
      players: Array.from(this.players.values()).map(p => ({
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        score: p.score,
        teamId: p.teamId,
        connected: p.connected,
        isBot: p.isBot
      })),
      teams: this.teams.map(t => ({
        id: t.id,
        name: t.name,
        color: t.color,
        score: t.score,
        memberIds: t.members.map(m => m.id)
      }))
    };
  }
}

module.exports = RoomManager;
