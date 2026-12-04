import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

// src/content.js é ESM em um pacote sem "type": "module"; carregamos por data URL
// para funcionar em qualquer versão do Node, sem aviso de módulo.
const fonte = readFileSync(new URL('../src/content.js', import.meta.url), 'utf8');
const { projects, menu, questions } = await import('data:text/javascript;base64,' + Buffer.from(fonte).toString('base64'));

const textoVazio = valor => typeof valor !== 'string' || valor.trim() === '';

test('festas: campos obrigatórios preenchidos e ids únicos', () => {
  assert.ok(Array.isArray(projects) && projects.length > 0);
  for (const festa of projects) {
    for (const campo of ['id', 'category', 'title', 'image', 'alt', 'description', 'format']) {
      assert.ok(!textoVazio(festa[campo]), `festa "${festa.id}" sem ${campo}`);
    }
    assert.ok(Array.isArray(festa.details) && festa.details.length > 0, `festa "${festa.id}" sem details`);
    festa.details.forEach(item => assert.ok(!textoVazio(item), `festa "${festa.id}" com detalhe vazio`));
  }
  assert.equal(new Set(projects.map(festa => festa.id)).size, projects.length, 'ids repetidos');
});

test('festas: imagens locais em /images/ e sem URL http', () => {
  for (const festa of projects) {
    assert.match(festa.image, /^\/images\/[\w-]+\.(webp|jpg|png)$/, `imagem inesperada em "${festa.id}"`);
  }
});

test('cardápio: pares título e descrição não vazios', () => {
  assert.ok(Array.isArray(menu) && menu.length > 0);
  for (const item of menu) {
    assert.equal(item.length, 2);
    item.forEach(texto => assert.ok(!textoVazio(texto)));
  }
});

test('dúvidas: pares pergunta e resposta não vazios, perguntas únicas', () => {
  assert.ok(Array.isArray(questions) && questions.length > 0);
  for (const [pergunta, resposta] of questions) {
    assert.ok(!textoVazio(pergunta) && pergunta.trim().endsWith('?'), `pergunta inválida: ${pergunta}`);
    assert.ok(!textoVazio(resposta));
  }
  assert.equal(new Set(questions.map(([pergunta]) => pergunta)).size, questions.length);
});

test('conteúdo não contém URLs http inseguras', () => {
  const tudo = JSON.stringify({ projects, menu, questions });
  assert.doesNotMatch(tudo, /http:\/\//i);
});
