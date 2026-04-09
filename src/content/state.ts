import type { Session, SessionTab, Mode, View, SortMode, SearchResult } from '../shared/types.js';

// ---- State ----
let visible = false;
let sessions: Session[] = [];
let filtered: Session[] = [];
let filteredTabs: SessionTab[] | null = null; // null = no active tab filter (show all)
let searchResults: SearchResult[] = [];
let selected = 0;
let mode: Mode = 'normal';
let view: View = 'sessions';
let focusedSession: Session | null = null;
let sortBy: SortMode = 'recent';
let commandBuffer = '';
let currentWindowId: number | null = null;
let activeSession: Session | null = null;
let selectSessionFor: 'addAllTabs' | 'addCurrentTab' | null = null;
let movingTab: { tab: SessionTab; fromSessionId: string } | null = null;
let openSessionIds: string[] = [];

// ---- Getters ----
export const getVisible = () => visible;
export const getSessions = () => sessions;
export const getFiltered = () => filtered;
export const getFilteredTabs = (): SessionTab[] | null => filteredTabs;
export const getSearchResults = () => searchResults;
export const getSelected = () => selected;
export const getMode = () => mode;
export const getView = () => view;
export const getFocusedSession = () => focusedSession;
export const getSortBy = () => sortBy;
export const getCommandBuffer = () => commandBuffer;
export const getCurrentWindowId = () => currentWindowId;
export const getActiveSession = () => activeSession;
export const getSelectSessionFor = () => selectSessionFor;
export const getMovingTab = () => movingTab;
export const getOpenSessionIds = () => openSessionIds;

// ---- Setters ----
export const setVisible = (v: boolean) => { visible = v; };
export const setSessions = (s: Session[]) => { sessions = s; };
export const setFiltered = (f: Session[]) => { filtered = f; };
export const setFilteredTabs = (t: SessionTab[] | null) => { filteredTabs = t; };
export const setSearchResults = (r: SearchResult[]) => { searchResults = r; };
export const setSelected = (n: number) => { selected = n; };
export const setMode = (m: Mode) => { mode = m; };
export const setView = (v: View) => { view = v; };
export const setFocusedSession = (s: Session | null) => { focusedSession = s; };
export const setSortBy = (s: SortMode) => { sortBy = s; };
export const setCommandBuffer = (s: string) => { commandBuffer = s; };
export const setCurrentWindowId = (id: number | null) => { currentWindowId = id; };
export const setActiveSession = (s: Session | null) => { activeSession = s; };
export const setSelectSessionFor = (v: 'addAllTabs' | 'addCurrentTab' | null) => { selectSessionFor = v; };
export const setMovingTab = (v: { tab: SessionTab; fromSessionId: string } | null) => { movingTab = v; };
export const setOpenSessionIds = (ids: string[]) => { openSessionIds = ids; };
