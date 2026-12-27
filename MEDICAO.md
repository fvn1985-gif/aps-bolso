# Medição Leve e Anônima — APS Bolso

Este documento lista **exatamente** os eventos medidos pelo [telemetry.js](telemetry.js) na Fase 1 de validação gratuita.

## Princípio de privacidade (allowlist fechada)

O módulo `telemetry.js` usa uma **lista fechada de eventos e campos** (`EVENT_ALLOWLIST`). Qualquer campo fora dessa lista é descartado automaticamente antes de gravar ou enviar.

**O app NUNCA coleta nem envia:**
- texto de SOAP gerado ou editado;
- queixas, observações ou anotações livres;
- sinais vitais, datas (DUM, nascimento) ou resultados de calculadoras;
- códigos digitados na busca;
- cookies de rastreamento, IP salvo no app, nome, CPF, e-mail ou identificador de paciente.

## Eventos enviados (lista completa)

| Evento | Gatilho | Campos exatos no payload |
|---|---|---|
| `app_open` | Abertura do app | `utm_source`, `utm_medium`, `utm_campaign`, `referrer_host`, `display_mode` (`standalone` ou `browser`), `ts_day` (`YYYY-MM-DD`) |
| `care_line_open` | Abertura inicial e troca de linha de cuidado na aba SOAP | `care_line` (ex.: `prenatal`, `hipertensao`), `ts_day` |
| `soap_generated` | Clique em **Gerar & Copiar Evolução SOAP** | `care_line`, `profile` (ex.: `primigesta`, `has_comp`), `ts_day` |
| `soap_copied` | Clique em **Copiar novamente** | `care_line`, `ts_day` |
| `pwa_installed` | Evento `appinstalled` do navegador ou primeiro acesso em modo `standalone` | `method` (`appinstalled_event` ou `standalone_detected`), `ts_day` |

## Armazenamento local e envio remoto

1. **Resumo local (sempre ativo, funciona offline):** os contadores agregados ficam em `localStorage` na chave `aps_bolso_anon_metrics_v1` e podem ser inspecionados pelo console do navegador com:
   ```js
   window.__apsTelemetry.getSummary()
   ```
2. **Coletor remoto (opcional):** por padrão, `CONFIG.telemetry.endpoint` e `CONFIG.telemetry.goatcounterUrl` estão vazios em `data/aps-data.js` (nenhum dado sai do aparelho até você informar um coletor).
   - Para ativar **endpoint próprio**: preencha `CONFIG.telemetry.endpoint` com uma URL HTTPS que aceite `POST` JSON via `sendBeacon` / `fetch(..., { keepalive: true })`.
   - Para ativar **GoatCounter** (gratuito, sem cookies): preencha `CONFIG.telemetry.goatcounterUrl` com a URL da sua instância (ex.: `https://seu-subdominio.goatcounter.com`).
   - Falhas de rede ou modo offline são ignoradas silenciosamente para nunca atrapalhar o atendimento.
