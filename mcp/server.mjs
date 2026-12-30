#!/usr/bin/env node
import { createInterface } from 'node:readline';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';

function getDbPath() {
  const base =
    process.platform === 'win32' && process.env.APPDATA
      ? process.env.APPDATA
      : join(homedir(), '.config');
  return join(base, 'daywinningformula', 'daywinningformula-db.json');
}

function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

async function readDb() {
  const dbPath = getDbPath();
  try {
    const raw = await readFile(dbPath, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return { tasks: [], habits: [], notes: [], settings: {} };
  }
}

async function writeDb(db) {
  const dbPath = getDbPath();
  await mkdir(dirname(dbPath), { recursive: true });
  const tmp = `${dbPath}.tmp-${Date.now()}`;
  await writeFile(tmp, JSON.stringify(db, null, 2), 'utf-8');
  await rename(tmp, dbPath);
}

const TOOLS = [
  {
    name: 'list_today_tasks',
    description: 'List all tasks scheduled for today in DayWinningFormula.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'add_task',
    description: 'Add a new task to DayWinningFormula.',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'Task title' },
        priority: { type: 'string', enum: ['high', 'medium', 'low'] },
        time: { type: 'string', description: 'Optional HH:MM 24h time' },
      },
      required: ['title'],
    },
  },
  {
    name: 'complete_task',
    description: 'Mark a task as completed by its ID.',
    inputSchema: {
      type: 'object',
      properties: { id: { type: 'string' } },
      required: ['id'],
    },
  },
  {
    name: 'add_note',
    description: 'Create a quick note page in DayWinningFormula.',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        content: { type: 'string' },
      },
      required: ['title', 'content'],
    },
  },
];

async function handleToolCall(name, args = {}) {
  const db = await readDb();
  const today = todayISO();
  const now = new Date().toISOString();

  if (name === 'list_today_tasks') {
    const tasks = (db.tasks || []).filter((t) => t.date === today);
    return { content: [{ type: 'text', text: JSON.stringify(tasks, null, 2) }] };
  }

  if (name === 'add_task') {
    const task = {
      id: `task-${Date.now()}`,
      title: String(args.title || '').trim(),
      completed: false,
      date: today,
      time: args.time || undefined,
      priority: args.priority || 'medium',
      createdAt: now,
      updatedAt: now,
    };
    db.tasks = [task, ...(db.tasks || [])];
    await writeDb(db);
    return { content: [{ type: 'text', text: `Added task "${task.title}" (${task.id})` }] };
  }

  if (name === 'complete_task') {
    let found = false;
    db.tasks = (db.tasks || []).map((t) => {
      if (t.id === args.id) {
        found = true;
        return { ...t, completed: true, updatedAt: now };
      }
      return t;
    });
    if (found) await writeDb(db);
    return {
      content: [{ type: 'text', text: found ? `Completed task ${args.id}` : `Task ${args.id} not found` }],
    };
  }

  if (name === 'add_note') {
    const note = {
      id: `note-${Date.now()}`,
      title: String(args.title || 'Quick Note'),
      content: String(args.content || ''),
      style: 'paper',
      updatedAt: now,
    };
    db.notes = [note, ...(db.notes || [])];
    await writeDb(db);
    return { content: [{ type: 'text', text: `Saved note "${note.title}" (${note.id})` }] };
  }

  throw new Error(`Unknown tool: ${name}`);
}

const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', async (line) => {
  if (!line.trim()) return;
  let req;
  try {
    req = JSON.parse(line);
  } catch {
    return;
  }

  const { id, method, params } = req;
  if (id === undefined) return;

  try {
    if (method === 'initialize') {
      process.stdout.write(
        `${JSON.stringify({
          jsonrpc: '2.0',
          id,
          result: {
            protocolVersion: '2024-11-05',
            capabilities: { tools: {} },
            serverInfo: { name: 'daywinningformula-mcp', version: '1.0.0' },
          },
        })}\n`
      );
    } else if (method === 'tools/list') {
      process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', id, result: { tools: TOOLS } })}\n`);
    } else if (method === 'tools/call') {
      const result = await handleToolCall(params?.name, params?.arguments);
      process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', id, result })}\n`);
    } else {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: '2.0', id, error: { code: -32601, message: 'Method not found' } })}\n`
      );
    }
  } catch (err) {
    process.stdout.write(
      `${JSON.stringify({ jsonrpc: '2.0', id, error: { code: -32000, message: err.message } })}\n`
    );
  }
});
