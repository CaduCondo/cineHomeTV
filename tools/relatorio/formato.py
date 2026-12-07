"""Formatos em português do Brasil usados no relatório (tempo, porcentagem, data)."""
from datetime import datetime, timedelta, timezone

BRASILIA = timezone(timedelta(hours=-3))


def tempo(segundos):
    """90.5 -> '1min 30s'; 4.25 -> '4,3s'. Fácil de ler no e-mail."""
    if segundos is None:
        return '—'
    if segundos < 60:
        return f'{segundos:.1f}s'.replace('.', ',')
    m, s = divmod(int(round(segundos)), 60)
    return f'{m}min {s:02d}s'


def diferenca(segundos):
    """+3,2s / -1min 05s, com sinal, para mostrar se ficou mais lento ou mais rápido."""
    if segundos is None:
        return '—'
    if abs(segundos) < 0.05:
        return '0,0s'  # sem "-0,0s": mudança desprezível
    sinal = '+' if segundos >= 0 else '-'
    return sinal + tempo(abs(segundos))


def porcentagem(valor):
    return f'{valor:.1f}%'.replace('.', ',')


def data_hora(iso):
    """'2026-12-07T01:30:00Z' -> '06/12/2026 22:30' (horário de Brasília)."""
    try:
        d = datetime.fromisoformat(iso.replace('Z', '+00:00'))
    except (ValueError, AttributeError):
        return iso or ''
    return d.astimezone(BRASILIA).strftime('%d/%m/%Y %H:%M')


def agora_iso():
    return datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
