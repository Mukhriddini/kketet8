const express = require('express');
const crypto = require('crypto');

const app = express();
const PORT = 3000;

app.use(express.json());

function unicodeLength(str) {
  return Array.from(str).length;
}

function unicodeReverse(str) {
  return Array.from(str).reverse().join('');
}

function caesarTransform(text, shift) {
  const mod = (n, m) => ((n % m) + m) % m;
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code >= 65 && code <= 90) {
      const base = 65;
      const idx = code - base;
      out += String.fromCharCode(base + mod(idx + shift, 26));
    } else if (code >= 97 && code <= 122) {
      const base = 97;
      const idx = code - base;
      out += String.fromCharCode(base + mod(idx + shift, 26));
    } else {
      out += text[i];
    }
  }
  return out;
}

app.get('/echo', (req, res) => {
  const { text } = req.query;
  if (typeof text !== 'string') return res.status(400).json({ error: 'text обязателен' });
  res.json({ text });
});

app.get('/length', (req, res) => {
  const { text } = req.query;
  if (typeof text !== 'string') return res.status(400).json({ error: 'text обязателен' });
  res.json({ length: unicodeLength(text) });
});

app.get('/reverse', (req, res) => {
  const { text } = req.query;
  if (typeof text !== 'string') return res.status(400).json({ error: 'text обязателен' });
  res.json({ reversed: unicodeReverse(text) });
});

app.get('/case', (req, res) => {
  const { text, type } = req.query;
  if (typeof text !== 'string') return res.status(400).json({ error: 'text обязателен' });
  if (type !== 'upper' && type !== 'lower') return res.status(400).json({ error: 'type должен быть upper или lower' });
  const result = type === 'upper' ? text.toUpperCase() : text.toLowerCase();
  res.json({ result });
});

app.get('/count-chars', (req, res) => {
  const { text, char } = req.query;
  if (typeof text !== 'string') return res.status(400).json({ error: 'text обязателен' });
  if (typeof char !== 'string') return res.status(400).json({ error: 'char обязателен' });
  if (Array.from(char).length !== 1) return res.status(400).json({ error: 'char должен быть ровно одним символом' });
  const target = Array.from(char)[0];
  let count = 0;
  for (const c of Array.from(text)) {
    if (c === target) count++;
  }
  res.json({ count });
});

app.post('/trim', (req, res) => {
  const { text } = req.body || {};
  if (typeof text !== 'string') return res.status(400).json({ error: 'text обязателен' });
  res.json({ trimmed: text.trim() });
});

app.put('/replace', (req, res) => {
  const { text, search, replace } = req.body || {};
  if (typeof text !== 'string' || typeof search !== 'string' || typeof replace !== 'string') {
    return res.status(400).json({ error: 'text, search и replace обязательны' });
  }
  const result = search === '' ? text : text.split(search).join(replace);
  res.json({ result });
});

app.get('/palindrome', (req, res) => {
  const { text } = req.query;
  if (typeof text !== 'string') return res.status(400).json({ error: 'text обязателен' });
  const normalized = Array.from(text.toLowerCase().replace(/\s+/g, '')).join('');
  const reversed = unicodeReverse(normalized);
  res.json({ isPalindrome: normalized === reversed });
});

app.get('/words', (req, res) => {
  const { text } = req.query;
  if (typeof text !== 'string') return res.status(400).json({ error: 'text обязателен' });
  const words = text.trim() === '' ? [] : text.trim().split(/\s+/);
  res.json({ words });
});

app.post('/concat', (req, res) => {
  const { strings, separator } = req.body || {};
  if (!Array.isArray(strings) || !strings.every(s => typeof s === 'string')) {
    return res.status(400).json({ error: 'strings должен быть массивом строк' });
  }
  const sep = typeof separator === 'string' ? separator : ' ';
  res.json({ result: strings.join(sep) });
});

app.get('/caesar', (req, res) => {
  const { text, shift, action } = req.query;
  if (typeof text !== 'string') return res.status(400).json({ error: 'text обязателен' });
  if (typeof shift === 'undefined') return res.status(400).json({ error: 'shift обязателен' });
  const s = Number.parseInt(shift, 10);
  if (Number.isNaN(s)) return res.status(400).json({ error: 'shift должен быть числом' });
  if (action !== 'encode' && action !== 'decode') return res.status(400).json({ error: 'action должен быть encode или decode' });
  const effShift = action === 'encode' ? s : -s;
  const result = caesarTransform(text, effShift);
  res.json({ result });
});

app.get('/char-stats', (req, res) => {
  const { text } = req.query;
  if (typeof text !== 'string') return res.status(400).json({ error: 'text обязателен' });
  const stats = {};
  for (const ch of Array.from(text.toLowerCase())) {
    if (ch.trim() === '') continue;
    stats[ch] = (stats[ch] || 0) + 1;
  }
  res.json({ stats });
});

app.get('/validate-email', (req, res) => {
  const { email } = req.query;
  if (typeof email !== 'string') return res.status(400).json({ error: 'email обязателен' });
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  res.json({ isValid: re.test(email) });
});

app.get('/random-string', (req, res) => {
  const { length, charset } = req.query;
  if (typeof length === 'undefined') return res.status(400).json({ error: 'length обязателен' });
  const len = Number.parseInt(length, 10);
  if (!Number.isInteger(len) || len < 0 || len > 10000) return res.status(400).json({ error: 'length должен быть целым числом от 0 до 10000' });
  const chars = typeof charset === 'string' && charset.length > 0
    ? charset
    : 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  if (chars.length === 0) return res.status(400).json({ error: 'charset не должен быть пустым' });
  let result = '';
  for (let i = 0; i < len; i++) {
    const idx = crypto.randomInt(0, chars.length);
    result += chars[idx];
  }
  res.json({ randomString: result });
});

app.put('/regex-replace', (req, res) => {
  const { text, pattern, replacement } = req.body || {};
  if (typeof text !== 'string' || typeof pattern !== 'string' || typeof replacement !== 'string') {
    return res.status(400).json({ error: 'text, pattern и replacement обязательны' });
  }
  try {
    const re = new RegExp(pattern, 'g');
    const result = text.replace(re, replacement);
    res.json({ result });
  } catch (e) {
    res.status(400).json({ error: 'Некорректное регулярное выражение' });
  }
});

app.listen(PORT, () => {
  console.log(`Сервер запущен на http://localhost:${PORT}`);
});

