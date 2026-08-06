type LogMeta = Record<string, unknown>

function format(level: string, message: string, meta?: LogMeta) {
  if (meta && Object.keys(meta).length > 0) {
    return [`[${level}] ${message}`, meta]
  }
  return [`[${level}] ${message}`]
}

export const logger = {
  info(message: string, meta?: LogMeta) {
    console.log(...format('INFO', message, meta))
  },
  warn(message: string, meta?: LogMeta) {
    console.warn(...format('WARN', message, meta))
  },
  error(message: string, meta?: LogMeta) {
    console.error(...format('ERROR', message, meta))
  },
  debug(message: string, meta?: LogMeta) {
    console.debug(...format('DEBUG', message, meta))
  },
}