'use strict';
const Session = (() => {
  const data = FLEET.value;
  const C = {"initial_state":{"mode":"interactive","base_key":"VDM-L03-S01.overview","recorded_proposal":"NONE","preview_placement":"NONE","robot_link":"connected","scope_basis":"NONE","scope_comparison":"none","route_history":[],"proposal_history":[],"return_emitted":false,"return_target":null,"motion_status":"settled","read_ready":true,"fallback_reason":null},"view_snapshot_fields":["base_key","preview_placement","robot_link","scope_basis","scope_comparison"],"stage_entry_rules":{"S01":"VDM-L03-S01.overview","S02":{"NONE":"VDM-L03-S02.unselected","A":"VDM-L03-S02.A","B":"VDM-L03-S02.B","C":"VDM-L03-S02.C","D":"VDM-L03-S02.D","selector":"preview_placement"},"S03":{"connected":"VDM-L03-S03.connected","lost":"VDM-L03-S03.lost","selector":"robot_link"},"S04":{"basis_NONE":"VDM-L03-S04.basis_required","otherwise":"VDM-L03-S04.{scope_comparison}"},"S05":"VDM-L03-S05.return"},"event_schema":{"common":{"type":"object","required":["type"],"additionalProperties":false,"rule":"Each event permits only type and the fields listed below. Reject an unknown event or value without modifying the current state."},"PREVIEW_PLACEMENT":{"value":{"required":true,"enum":["A","B","C","D"]}},"RECORD_PROPOSAL":{"value":{"required":true,"enum":["A","B","C","D"]}},"CHOOSE_SCOPE_BASIS":{"value":{"required":true,"enum":["A","B","C"]}},"REOPEN_SCOPE_BASIS":{},"SET_LINK":{"value":{"required":true,"enum":["connected","lost"]}},"SET_SCOPE":{"value":{"required":true,"enum":["none","limited","wider"]}},"NEXT":{},"BACK":{},"JUMP_STAGE":{"stage":{"required":true,"enum":["S01","S02","S03","S04","S05"]}},"PLAY":{},"PAUSE":{},"REPLAY":{},"RESET_STAGE":{},"SHOW_FINAL":{},"ENTER_FALLBACK":{"reason":{"required":true,"enum":["interaction_unavailable","presenter_selected_static"]}},"RETURN_TO_SLIDES":{},"RELOAD":{"snapshot":{"required":true,"type":"validated_snapshot_envelope"}},"FULL_RESTART":{"confirm":{"required":true,"const":true}}},"state_fields":{"mode":{"enum":["interactive","static_fallback","returned"]},"base_key":{"enum":["VDM-L03-S01.overview","VDM-L03-S02.unselected","VDM-L03-S02.A","VDM-L03-S02.B","VDM-L03-S02.C","VDM-L03-S02.D","VDM-L03-S03.connected","VDM-L03-S03.lost","VDM-L03-S04.basis_required","VDM-L03-S04.none","VDM-L03-S04.limited","VDM-L03-S04.wider","VDM-L03-S05.return","VDM-L03-FALLBACK.before","VDM-L03-FALLBACK.after","VDM-L03-FALLBACK.return"]},"recorded_proposal":{"enum":["NONE","A","B","C","D"]},"preview_placement":{"enum":["NONE","A","B","C","D"]},"robot_link":{"enum":["connected","lost"]},"scope_basis":{"enum":["NONE","A","B","C"]},"scope_comparison":{"enum":["none","limited","wider"]},"route_history":{"type":"array_of_view_snapshots"},"proposal_history":{"type":"array_of_explicit_record_events"},"return_emitted":{"type":"boolean"},"return_target":{"enum":[null,"SLD-L03-16.observe","SLD-L03-16.fallback_return"]},"motion_status":{"enum":["settled","playing","paused"]},"read_ready":{"type":"boolean"},"fallback_reason":{"enum":[null,"interaction_unavailable","presenter_selected_static"]}},"base_state_contracts":[{"base_key":"VDM-L03-S01.overview","route":"interactive","stage":"S01","basis":false},{"base_key":"VDM-L03-S02.unselected","route":"interactive","stage":"S02","basis":false},{"base_key":"VDM-L03-S02.A","route":"interactive","stage":"S02","basis":false},{"base_key":"VDM-L03-S02.B","route":"interactive","stage":"S02","basis":false},{"base_key":"VDM-L03-S02.C","route":"interactive","stage":"S02","basis":false},{"base_key":"VDM-L03-S02.D","route":"interactive","stage":"S02","basis":false},{"base_key":"VDM-L03-S03.connected","route":"interactive","stage":"S03","basis":false},{"base_key":"VDM-L03-S03.lost","route":"interactive","stage":"S03","basis":false},{"base_key":"VDM-L03-S04.basis_required","route":"interactive","stage":"S04","basis":false},{"base_key":"VDM-L03-S04.none","route":"interactive","stage":"S04","basis":true},{"base_key":"VDM-L03-S04.limited","route":"interactive","stage":"S04","basis":true},{"base_key":"VDM-L03-S04.wider","route":"interactive","stage":"S04","basis":true},{"base_key":"VDM-L03-S05.return","route":"interactive","stage":"S05","basis":false},{"base_key":"VDM-L03-FALLBACK.before","route":"static_fallback","stage":"FALLBACK","basis":false},{"base_key":"VDM-L03-FALLBACK.after","route":"static_fallback","stage":"FALLBACK","basis":false},{"base_key":"VDM-L03-FALLBACK.return","route":"static_fallback","stage":"FALLBACK","basis":false}],"snapshot":"spc_viz_snapshot/1","exits":{"interactive":"SLD-L03-16.observe","static_fallback":"SLD-L03-16.fallback_return"}};
  const copy = {
    basis_required: 'Choose A, B or C to compare update groups.',
    basis_reopen: 'Choose a new basis. The recorded proposal stays the same.',
    unknown_event: 'Select an available option.',
    record_without_matching_preview: 'Select an option to preview it first.',
    restore_failed_with_current_state: 'This snapshot does not match this demo.',
    restore_failed_without_current_state: 'Start a new session or use the static comparison.'
  };
  const start = () => structuredClone(C.initial_state);
  const bases = new Map(C.base_state_contracts.map(b => [b.base_key, b]));
  const stages = Object.keys(C.stage_entry_rules);
  const staticKeys = [...bases.values()].filter(b => b.route === 'static_fallback').map(b => b.base_key);
  const stage = s => bases.get(s.base_key)?.stage;
  const exact = (obj, keys) => !!obj && typeof obj === 'object' && !Array.isArray(obj)
    && Object.keys(obj).length === keys.length && keys.every(k => Object.hasOwn(obj, k));
  const viewOf = s => Object.fromEntries(C.view_snapshot_fields.map(k => [k, s[k]]));
  const entry = (s, name) => {
    const rule = C.stage_entry_rules[name];
    if (name === 'S04') return s.scope_basis === 'NONE' ? rule.basis_NONE
      : rule.otherwise.replace('{scope_comparison}', s.scope_comparison);
    return typeof rule === 'string' ? rule : rule[s[rule.selector]];
  };
  const key = s => s.base_key + '|P=' + s.recorded_proposal +
    (bases.get(s.base_key)?.basis ? '|B=' + s.scope_basis : '');
  const hasView = k => View.canShow(k);
  const complete = () => View.valid;
  function validView(v, route, proposal) {
    const spec = bases.get(v.base_key);
    return spec?.route === route && C.view_snapshot_fields.every(k => C.state_fields[k].enum.includes(v[k]))
      && (v.scope_basis !== 'NONE' || v.scope_comparison === 'none')
      && (route === 'static_fallback' || entry(v, spec.stage) === v.base_key)
      && hasView(key({...v, recorded_proposal:proposal}));
  }
  function follows(prev, next) {
    const changes = C.view_snapshot_fields.slice(1).filter(k => prev[k] !== next[k]);
    if (stage(prev) !== stage(next) || stage(next) === 'FALLBACK') {
      return !changes.length && prev.base_key !== next.base_key &&
        (stage(next) !== 'FALLBACK' || next.base_key === staticKeys[0]
          || staticKeys.indexOf(next.base_key) === staticKeys.indexOf(prev.base_key) + 1);
    }
    if (stage(next) === 'S02') return changes.length === 1 && changes[0] === 'preview_placement';
    if (stage(next) === 'S03') return changes.length === 1 && changes[0] === 'robot_link';
    if (stage(next) !== 'S04' || !changes.length || changes.some(k => !k.startsWith('scope_'))) return false;
    if (prev.scope_basis === next.scope_basis) return true;
    return (next.scope_basis === 'NONE' || prev.scope_basis === 'NONE') && next.scope_comparison === 'none';
  }
  function validState(s) {
    if (!exact(s, Object.keys(C.initial_state))) return false;
    for (const [name, rule] of Object.entries(C.state_fields)) {
      if (rule.enum && !rule.enum.includes(s[name])) return false;
      if (rule.type === 'boolean' && typeof s[name] !== 'boolean') return false;
    }
    const route = s.fallback_reason ? 'static_fallback' : 'interactive';
    const end = s.mode === 'returned';
    if (end !== s.return_emitted || s.return_target !== (end ? C.exits[route] : null)
      || (end ? !s.base_key.endsWith('.return') : s.mode !== route)
      || s.read_ready !== (s.motion_status === 'settled')
      || ((end || s.fallback_reason) && !s.read_ready)
      || !validView(s, route, s.recorded_proposal)
      || !Array.isArray(s.route_history) || !Array.isArray(s.proposal_history)) return false;
    let last = 'NONE';
    for (const event of s.proposal_history) {
      if (!exact(event, ['old','new','base_key']) || event.old !== last || event.new === last ||
          !C.event_schema.RECORD_PROPOSAL.value.enum.includes(event.new) ||
          event.base_key !== C.stage_entry_rules.S02[event.new]) return false;
      last = event.new;
    }
    if (last !== s.recorded_proposal) return false;
    let prev = null;
    for (const v of [...s.route_history, viewOf(s)]) {
      if (!exact(v, C.view_snapshot_fields) || !validView(v, route, last) || (prev && !follows(prev, v))) return false;
      prev = v;
    }
    const first = s.route_history[0] || s;
    return route === 'interactive' ? C.view_snapshot_fields.every(k => first[k] === C.initial_state[k])
      : first.base_key === staticKeys[0];
  }
  const snapshot = s => ({schema_version:C.snapshot, contract_version:data.version, run_id:data.run, state:structuredClone(s)});
  function restore(x) {
    if (!exact(x, ['schema_version','contract_version','run_id','state']) || x.schema_version !== C.snapshot ||
      x.contract_version !== data.version || x.run_id !== data.run || !validState(x.state)) return null;
    return {...structuredClone(x.state), motion_status:'settled', read_ready:true};
  }
  function validEvent(e) {
    if (typeof e?.type !== 'string' || !Object.hasOwn(C.event_schema, e.type) || e.type === 'common') return false;
    const schema = C.event_schema[e.type];
    if (!exact(e, ['type', ...Object.keys(schema)])) return false;
    return Object.entries(schema).every(([k, r]) => (!r.enum || r.enum.includes(e[k]))
      && (!Object.hasOwn(r, 'const') || r.const === e[k]));
  }
  function apply(current, e) {
    const reject = (message = '') => ({state:current, message});
    if (!validEvent(e)) return reject(copy.unknown_event);
    const {type, value} = e;
    if (type === 'FULL_RESTART') return {state:start()};
    if (type === 'RELOAD') {
      const valid = restore(e.snapshot);
      return valid ? {state:valid} : reject(current ? copy.restore_failed_with_current_state : copy.restore_failed_without_current_state);
    }
    if (!current && type !== 'ENTER_FALLBACK') return reject(copy.restore_failed_without_current_state);
    const s = {...(current || start())}, at = stage(s), interactive = s.mode === 'interactive';
    if (s.mode === 'returned') return reject(type === 'RETURN_TO_SLIDES' ? copy.already_returned : copy.unknown_event);
    if (['PLAY','PAUSE','SHOW_FINAL','REPLAY'].includes(type)) {
      if (type === 'PAUSE' && s.motion_status === 'playing') s.motion_status = 'paused';
      if (type === 'PLAY' && s.motion_status === 'paused') s.motion_status = 'playing';
      if (type === 'SHOW_FINAL') s.motion_status = 'settled';
      s.read_ready = s.motion_status === 'settled';
      return {state:s, playback:type};
    }
    const previous = viewOf(s);
    let push = true, message = '', emit = null, animate = false;
    switch (type) {
      case 'PREVIEW_PLACEMENT':
        if (at !== 'S02') return reject(copy.unknown_event);
        s.preview_placement = value;
        s.base_key = entry(s, at);
        animate = true;
        break;
      case 'RECORD_PROPOSAL':
        if (at !== 'S02' || value !== s.preview_placement) return reject(copy.record_without_matching_preview);
        if (s.recorded_proposal === value) return reject();
        s.proposal_history = [...s.proposal_history, {old:s.recorded_proposal, new:value, base_key:s.base_key}];
        s.recorded_proposal = value;
        push = false;
        break;
      case 'SET_LINK':
        if (at !== 'S03') return reject(copy.unknown_event);
        s.robot_link = value;
        s.base_key = entry(s, at);
        animate = true;
        break;
      case 'CHOOSE_SCOPE_BASIS':
        if (at !== 'S04' || s.scope_basis !== 'NONE') return reject(copy.unknown_event);
        s.scope_basis = value;
        s.scope_comparison = 'none';
        s.base_key = entry(s, at);
        break;
      case 'REOPEN_SCOPE_BASIS':
        if (at !== 'S04' || s.scope_basis === 'NONE') return reject(copy.unknown_event);
        s.scope_basis = 'NONE';
        s.scope_comparison = 'none';
        s.base_key = entry(s, at);
        message = copy.basis_reopen;
        break;
      case 'SET_SCOPE':
        if (at !== 'S04') return reject(copy.unknown_event);
        if (s.scope_basis === 'NONE') return reject(copy.basis_required);
        s.scope_comparison = value;
        s.base_key = entry(s, at);
        animate = true;
        break;
      case 'NEXT':
        if (s.base_key.endsWith('.return')) return reject();
        if (at === 'S04' && s.scope_basis === 'NONE') return reject(copy.basis_required);
        s.base_key = interactive ? entry(s, stages[stages.indexOf(at) + 1])
          : staticKeys[staticKeys.indexOf(s.base_key) + 1];
        break;
      case 'BACK':
        if (!s.route_history.length) return reject();
        Object.assign(s, s.route_history.at(-1));
        s.route_history = s.route_history.slice(0,-1);
        push = false;
        break;
      case 'JUMP_STAGE':
        if (!interactive) return reject(copy.unknown_event);
        s.base_key = entry(s, e.stage);
        break;
      case 'RESET_STAGE':
        if (at === 'S02') s.preview_placement = 'NONE';
        if (at === 'S03') s.robot_link = 'connected';
        if (at === 'S04') s.scope_comparison = 'none';
        s.base_key = interactive ? entry(s, at) : staticKeys[0];
        break;
      case 'ENTER_FALLBACK':
        if (!interactive) return reject(copy.unknown_event);
        Object.assign(s, {mode:'static_fallback', base_key:staticKeys[0], route_history:[], fallback_reason:e.reason});
        push = false;
        message = '';
        break;
      case 'RETURN_TO_SLIDES':
        if (!s.base_key.endsWith('.return') || !s.read_ready) return reject(copy.unknown_event);
        emit = C.exits[s.mode];
        Object.assign(s, {mode:'returned', return_target:emit, return_emitted:true});
        push = false;
        break;
      default: return reject(copy.unknown_event);
    }
    if (push && previous.base_key === s.base_key) return reject();
    if (push) s.route_history = [...s.route_history, previous];
    if (!hasView(key(s))) throw Error('Incomplete reading');
    animate ||= stage(s) === 'S05' && previous.base_key !== s.base_key;
    return {state:{...s, motion_status:'settled', read_ready:true}, message, emit, animate};
  }
  return {apply, start, key, stage, stages, staticKeys, snapshot, restore, validState, complete, copy};
})();
