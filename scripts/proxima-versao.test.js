import { describe, expect, it } from 'vitest';
import {
  calcularVersao,
  classificarCommit,
  gerarNotas,
  incrementar,
  tipoDeIncremento,
} from './proxima-versao.js';

describe('classificarCommit', () => {
  it('feat gera MINOR', () => {
    expect(classificarCommit('feat(cron): aceita nomes de meses')).toBe('minor');
  });

  it('fix e perf geram PATCH', () => {
    expect(classificarCommit('fix: corrige passo em intervalo')).toBe('patch');
    expect(classificarCommit('perf(cron): acelera próximas execuções')).toBe('patch');
  });

  it('exclamação ou BREAKING CHANGE geram MAJOR', () => {
    expect(classificarCommit('feat(cron)!: remove atalho @annually')).toBe('major');
    expect(classificarCommit('refactor: x\n\nBREAKING CHANGE: muda a saída')).toBe('major');
  });

  it('docs, chore e ci não geram release', () => {
    expect(classificarCommit('docs: atualiza README')).toBe('none');
    expect(classificarCommit('chore(deps): atualiza vite')).toBe('none');
    expect(classificarCommit('ci: adiciona pipeline')).toBe('none');
  });
});

describe('tipoDeIncremento e incrementar', () => {
  it('vale o maior incremento do conjunto', () => {
    expect(tipoDeIncremento(['fix: a', 'feat: b', 'docs: c'])).toBe('minor');
    expect(tipoDeIncremento(['docs: a'])).toBe('none');
  });

  it('incrementa cada parte do SemVer', () => {
    expect(incrementar('1.2.3', 'major')).toBe('2.0.0');
    expect(incrementar('1.2.3', 'minor')).toBe('1.3.0');
    expect(incrementar('1.2.3', 'patch')).toBe('1.2.4');
    expect(incrementar('1.2.3', 'none')).toBe('1.2.3');
  });
});

describe('calcularVersao', () => {
  it('sem tag, a primeira baseline é 1.0.0 (PGC 9.1)', () => {
    expect(calcularVersao(null, ['ci: adiciona pipeline'])).toMatchObject({
      versao: '1.0.0',
      release: true,
    });
  });

  it('com tag, só há release se houver feat, fix ou breaking', () => {
    expect(calcularVersao('v1.0.0', ['fix: a'])).toMatchObject({ versao: '1.0.1', release: true });
    expect(calcularVersao('v1.0.0', ['docs: a'])).toMatchObject({ versao: '1.0.0', release: false });
  });
});

describe('gerarNotas', () => {
  it('agrupa por tipo e omite grupos vazios', () => {
    const notas = gerarNotas('1.1.0', ['feat(cron): meses', 'fix: passo']);
    expect(notas).toMatch(/## v1\.1\.0/);
    expect(notas).toMatch(/### Funcionalidades\n- feat\(cron\): meses/);
    expect(notas).toMatch(/### Correções\n- fix: passo/);
    expect(notas).not.toMatch(/Outros/);
  });
});
