import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { formatINR } from '../utils/formatters';
import { Trophy, Plus, Users, Award, Play, CheckCircle, ShieldCheck, X } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function TournamentsView() {
  const { refreshAll, addToast } = useApp();
  const [tournaments, setTournaments] = useState([]);
  const [selectedTournament, setSelectedTournament] = useState(null);
  const [details, setDetails] = useState({ tournament: null, participants: [], matches: [] });
  const [scoringMatch, setScoringMatch] = useState(null);
  const [p1Score, setP1Score] = useState(2);
  const [p2Score, setP2Score] = useState(1);
  const [winnerName, setWinnerName] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  // New Tournament form
  const [name, setName] = useState('');
  const [gameName, setGameName] = useState('EA SPORTS FC 24');
  const [entryFee, setEntryFee] = useState(250);
  const [maxParticipants, setMaxParticipants] = useState(16);
  const [prizePool, setPrizePool] = useState(3200);

  // Register Player form
  const [regPlayerName, setRegPlayerName] = useState('');
  const [regPlayerPhone, setRegPlayerPhone] = useState('');

  const fetchTournaments = async () => {
    try {
      const res = await fetch('/api/tournaments').then(r => r.json());
      if (res.success && res.data.length > 0) {
        setTournaments(res.data);
        if (!selectedTournament) {
          loadDetails(res.data[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadDetails = async (id) => {
    try {
      setSelectedTournament(id);
      const res = await fetch(`/api/tournaments/${id}`).then(r => r.json());
      if (res.success) {
        setDetails(res.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTournaments();
  }, []);

  const handleScoreSubmit = async (e) => {
    e.preventDefault();
    if (!scoringMatch || !winnerName) return;

    try {
      const res = await fetch(`/api/tournaments/matches/${scoringMatch.id}/score`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          player1_score: Number(p1Score),
          player2_score: Number(p2Score),
          winner_name: winnerName
        })
      }).then(r => r.json());

      if (res.success) {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
        addToast(`Match result recorded! Winner: ${winnerName}`, 'success');
        setScoringMatch(null);
        loadDetails(selectedTournament);
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleRegisterPlayer = async (e) => {
    e.preventDefault();
    if (!regPlayerName) return;

    try {
      const res = await fetch(`/api/tournaments/${selectedTournament}/register-player`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          player_name: regPlayerName,
          player_phone: regPlayerPhone
        })
      }).then(r => r.json());

      if (res.success) {
        addToast(`Player ${regPlayerName} registered with entry fee!`, 'success');
        setShowRegister(false);
        setRegPlayerName('');
        setRegPlayerPhone('');
        loadDetails(selectedTournament);
        refreshAll();
      } else {
        addToast(res.error || 'Registration failed.', 'error');
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleCreateTournament = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/tournaments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          game_name: gameName,
          entry_fee: Number(entryFee),
          max_participants: Number(maxParticipants),
          prize_pool: Number(prizePool),
          first_prize: Number(prizePool) * 0.6,
          second_prize: Number(prizePool) * 0.25,
          third_prize: Number(prizePool) * 0.15
        })
      }).then(r => r.json());

      if (res.success) {
        addToast(`Tournament ${name} created!`, 'success');
        setShowCreate(false);
        fetchTournaments();
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleGenerateBracket = async () => {
    try {
      const res = await fetch(`/api/tournaments/${selectedTournament}/generate-bracket`, {
        method: 'POST'
      }).then(r => r.json());

      if (res.success) {
        addToast(`Bracket generated with ${res.matchCount} initial matches!`, 'success');
        loadDetails(selectedTournament);
      } else {
        addToast(res.error || 'Failed to generate bracket.', 'error');
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const activeTourn = details.tournament || tournaments[0] || {};

  return (
    <div className="p-6 space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            Esports Tournament Management
          </h2>
          <p className="text-xs text-slate-400">
            FIFA/FC 24, Tekken 8, Mortal Kombat brackets, entry fees, and prize pool payouts
          </p>
        </div>

        <button
          onClick={() => setShowCreate(true)}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs shadow-lg shadow-amber-500/20 flex items-center gap-1.5 transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          Create Tournament
        </button>
      </div>

      {/* Tournament Selector Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {tournaments.map(t => (
          <button
            key={t.id}
            onClick={() => loadDetails(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-2 ${
              selectedTournament === t.id
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-md'
                : 'bg-dark-850 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>{t.name}</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-dark-900 border border-slate-700 uppercase">
              {t.status}
            </span>
          </button>
        ))}
      </div>

      {/* Tournament Overview Banner */}
      {activeTourn.id && (
        <div className="p-6 rounded-2xl bg-gradient-to-r from-dark-850 via-dark-800 to-amber-950/20 border border-amber-500/30 shadow-xl grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block mb-1">Game Title</span>
            <h3 className="text-xl font-black text-white">{activeTourn.game_name}</h3>
            <span className="text-xs text-slate-400">Knockout Single Elimination</span>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Total Prize Pool</span>
            <div className="text-2xl font-black font-mono text-emerald-400">{formatINR(activeTourn.prize_pool || 0)}</div>
            <span className="text-[11px] text-slate-400">1st: {formatINR(activeTourn.first_prize || 0)} &bull; 2nd: {formatINR(activeTourn.second_prize || 0)}</span>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Registration</span>
            <div className="text-xl font-black font-mono text-cyan-400">
              {details.participants.length} / {activeTourn.max_participants || 16} Players
            </div>
            <span className="text-[11px] text-slate-400">Entry Fee: {formatINR(activeTourn.entry_fee || 0)}</span>
          </div>

          <div className="flex flex-col justify-center gap-2">
            <button
              onClick={() => setShowRegister(true)}
              className="w-full py-2 px-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-md shadow-cyan-600/20"
            >
              + Register Player
            </button>
            {details.matches.length === 0 && (
              <button
                onClick={handleGenerateBracket}
                className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs"
              >
                Auto-Generate Bracket
              </button>
            )}
          </div>
        </div>
      )}

      {/* Knockout Bracket View */}
      <div className="bg-dark-850 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-cyan-400" />
            Knockout Match Bracket
          </h3>
          <span className="text-xs text-slate-400">Click any match to record or update score</span>
        </div>

        {details.matches.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-xs">
            No matches scheduled yet. Register players and click 'Auto-Generate Bracket'.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {details.matches.map(m => {
              const isCompleted = m.status === 'completed';
              return (
                <div
                  key={m.id}
                  onClick={() => {
                    setScoringMatch(m);
                    setP1Score(m.player1_score || 0);
                    setP2Score(m.player2_score || 0);
                    setWinnerName(m.winner_name || m.player1_name || '');
                  }}
                  className={`p-4 rounded-xl border cursor-pointer transition hover:-translate-y-0.5 ${
                    isCompleted
                      ? 'bg-dark-900 border-emerald-500/30'
                      : 'bg-dark-900/70 border-slate-800 hover:border-cyan-500/50'
                  }`}
                >
                  <div className="flex justify-between items-center text-[10px] text-slate-500 mb-2 uppercase font-mono">
                    <span>Match #{m.match_number}</span>
                    <span className={isCompleted ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                      {m.status}
                    </span>
                  </div>

                  {/* Player 1 */}
                  <div className={`flex justify-between items-center py-1.5 px-2 rounded-lg text-xs font-semibold ${
                    m.winner_name === m.player1_name ? 'bg-emerald-500/10 text-emerald-300 font-bold' : 'text-slate-300'
                  }`}>
                    <span className="truncate max-w-[130px]">{m.player1_name || 'TBD'}</span>
                    <span className="font-mono">{m.player1_score}</span>
                  </div>

                  {/* Player 2 */}
                  <div className={`flex justify-between items-center py-1.5 px-2 rounded-lg text-xs font-semibold mt-1 ${
                    m.winner_name === m.player2_name ? 'bg-emerald-500/10 text-emerald-300 font-bold' : 'text-slate-300'
                  }`}>
                    <span className="truncate max-w-[130px]">{m.player2_name || 'TBD'}</span>
                    <span className="font-mono">{m.player2_score}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Match Score Modal */}
      {scoringMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fadeIn">
          <div className="bg-dark-850 border border-slate-700/80 rounded-2xl w-full max-w-sm shadow-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-white text-center">Record Match Score</h3>
            <p className="text-xs text-slate-400 text-center">Match #{scoringMatch.match_number}</p>

            <form onSubmit={handleScoreSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3 p-3 bg-dark-900 rounded-xl border border-slate-800 text-center">
                <div>
                  <span className="block text-xs font-bold text-white truncate mb-1">{scoringMatch.player1_name}</span>
                  <input
                    type="number"
                    min="0"
                    value={p1Score}
                    onChange={e => {
                      const s = Number(e.target.value);
                      setP1Score(s);
                      if (s > p2Score) setWinnerName(scoringMatch.player1_name);
                      else if (p2Score > s) setWinnerName(scoringMatch.player2_name);
                    }}
                    className="w-16 mx-auto px-2 py-1.5 bg-dark-850 border border-slate-700 rounded-lg text-center font-mono font-bold text-lg text-white"
                  />
                </div>
                <div>
                  <span className="block text-xs font-bold text-white truncate mb-1">{scoringMatch.player2_name}</span>
                  <input
                    type="number"
                    min="0"
                    value={p2Score}
                    onChange={e => {
                      const s = Number(e.target.value);
                      setP2Score(s);
                      if (s > p1Score) setWinnerName(scoringMatch.player2_name);
                      else if (p1Score > s) setWinnerName(scoringMatch.player1_name);
                    }}
                    className="w-16 mx-auto px-2 py-1.5 bg-dark-850 border border-slate-700 rounded-lg text-center font-mono font-bold text-lg text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Select Winner
                </label>
                <select
                  value={winnerName}
                  onChange={e => setWinnerName(e.target.value)}
                  className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs"
                  required
                >
                  <option value="">-- Choose Winner --</option>
                  <option value={scoringMatch.player1_name}>{scoringMatch.player1_name}</option>
                  <option value={scoringMatch.player2_name}>{scoringMatch.player2_name}</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setScoringMatch(null)}
                  className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white font-bold text-xs"
                >
                  Save Result
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Register Player Modal */}
      {showRegister && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-dark-850 border border-slate-700/80 rounded-2xl w-full max-w-sm shadow-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-white">Register Tournament Participant</h3>
            <p className="text-xs text-slate-400">Entry fee: {formatINR(activeTourn.entry_fee || 0)}</p>

            <form onSubmit={handleRegisterPlayer} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Player / Gamer Tag
                </label>
                <input
                  type="text"
                  value={regPlayerName}
                  onChange={e => setRegPlayerName(e.target.value)}
                  placeholder="e.g. ShadowStriker99"
                  className="w-full px-3.5 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Phone (Optional)
                </label>
                <input
                  type="tel"
                  value={regPlayerPhone}
                  onChange={e => setRegPlayerPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowRegister(false)}
                  className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white font-bold text-xs"
                >
                  Register & Collect Fee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Tournament Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-dark-850 border border-slate-700/80 rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">Create New Tournament</h3>
              <button onClick={() => setShowCreate(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTournament} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Tournament Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Apex Weekend FIFA Showdown"
                  className="w-full px-3.5 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Game
                  </label>
                  <select
                    value={gameName}
                    onChange={e => setGameName(e.target.value)}
                    className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs"
                  >
                    <option value="EA SPORTS FC 24">EA SPORTS FC 24</option>
                    <option value="Tekken 8">Tekken 8</option>
                    <option value="Mortal Kombat 1">Mortal Kombat 1</option>
                    <option value="Call of Duty: Warzone">Call of Duty</option>
                    <option value="Valorant LAN 5v5">Valorant LAN</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Max Players
                  </label>
                  <select
                    value={maxParticipants}
                    onChange={e => setMaxParticipants(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs"
                  >
                    <option value={8}>8 Players (Quarter-Finals)</option>
                    <option value={16}>16 Players (Round of 16)</option>
                    <option value={32}>32 Players (Round of 32)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Entry Fee (₹)
                  </label>
                  <input
                    type="number"
                    value={entryFee}
                    onChange={e => {
                      const ef = Number(e.target.value);
                      setEntryFee(ef);
                      setPrizePool(ef * maxParticipants * 0.8);
                    }}
                    className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-sm font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Total Prize Pool (₹)
                  </label>
                  <input
                    type="number"
                    value={prizePool}
                    onChange={e => setPrizePool(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-sm font-mono"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs"
                >
                  Publish Tournament
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
