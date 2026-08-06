import nodemailer from 'nodemailer'
import { env } from '@/lib/config/env'
import { logger } from '@/lib/observability/logger'

let transporter: nodemailer.Transporter | null = null

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST || 'localhost',
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth:
        env.SMTP_USER && env.SMTP_PASS
          ? { user: env.SMTP_USER, pass: env.SMTP_PASS }
          : undefined,
    })
  }

  return transporter
}

export function isEmailConfigured(): boolean {
  return Boolean(env.SMTP_HOST)
}

export async function sendPasswordChangeCodeEmail(to: string, name: string, code: string): Promise<boolean> {
  if (!isEmailConfigured()) {
    logger.warn('Email not configured — skipping password code email', { to })
    return false
  }

  try {
    await getTransporter().sendMail({
      from: `"${env.SMTP_FROM_NAME}" <${env.SMTP_FROM}>`,
      to,
      subject: 'Código de segurança — Alteração de palavra-passe',
      html: `
        <!DOCTYPE html>
        <html>
        <head><meta charset="utf-8"></head>
        <body style="font-family: Arial, sans-serif; padding: 24px; color: #333;">
          <div style="max-width: 520px; margin: 0 auto;">
            <h2 style="color: #2563eb;">Código de segurança</h2>
            <p>Olá <strong>${name}</strong>,</p>
            <p>Recebemos um pedido para alterar a palavra-passe da sua conta Preparação Inteligente. Use o código abaixo para confirmar:</p>
            <div style="background: #f3f4f6; border-radius: 8px; padding: 20px; margin: 20px 0; text-align: center;">
              <span style="font-size: 28px; font-weight: bold; letter-spacing: 8px; font-family: monospace; color: #2563eb;">${code}</span>
            </div>
            <p style="font-size: 13px; color: #6b7280;">O código é válido por 10 minutos. Se não foi você que fez este pedido, ignore este email — a sua palavra-passe não será alterada.</p>
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
            <p style="font-size: 12px; color: #9ca3af;">Preparação Inteligente</p>
          </div>
        </body>
        </html>
      `,
    })
    logger.info('Password change code email sent', { to })
    return true
  } catch (error) {
    logger.error('Failed to send password change code email', { to, error })
    return false
  }
}

export async function sendWelcomeEmail(to: string, name: string, temporaryPassword: string, officeName: string): Promise<boolean> {
  if (!isEmailConfigured()) {
    logger.warn('Email not configured — skipping welcome email', { to })
    return false
  }

  try {
    await getTransporter().sendMail({
      from: `"${env.SMTP_FROM_NAME}" <${env.SMTP_FROM}>`,
      to,
      subject: `Bem-vindo ao ${officeName} — Preparação Inteligente`,
      html: `
        <!DOCTYPE html>
        <html>
        <head><meta charset="utf-8"></head>
        <body style="font-family: Arial, sans-serif; padding: 24px; color: #333;">
          <div style="max-width: 520px; margin: 0 auto;">
            <h2 style="color: #2563eb;">Bem-vindo ao ${officeName}</h2>
            <p>Olá <strong>${name}</strong>,</p>
            <p>O seu acesso ao Preparação Inteligente foi criado. Use as credenciais abaixo para entrar:</p>
            <table style="background: #f3f4f6; border-radius: 8px; padding: 16px; margin: 20px 0;">
              <tr><td style="font-size: 13px; color: #6b7280;">Email</td></tr>
              <tr><td style="font-size: 15px; font-weight: bold;">${to}</td></tr>
              <tr><td style="font-size: 13px; color: #6b7280; padding-top: 10px;">Palavra-passe temporária</td></tr>
              <tr><td style="font-size: 15px; font-weight: bold; font-family: monospace;">${temporaryPassword}</td></tr>
            </table>
            <p style="font-size: 13px; color: #6b7280;">Recomendamos que altere a sua palavra-passe após o primeiro login.</p>
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
            <p style="font-size: 12px; color: #9ca3af;">Preparação Inteligente</p>
          </div>
        </body>
        </html>
      `,
    })
    logger.info('Welcome email sent', { to })
    return true
  } catch (error) {
    logger.error('Failed to send welcome email', { to, error })
    return false
  }
}