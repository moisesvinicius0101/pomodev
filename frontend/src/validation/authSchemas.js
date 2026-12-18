import { z } from 'zod'

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email('Informe um e-mail válido.')
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, 'Informe um e-mail válido.')

export const senhaSchema = z
  .string()
  .min(8, 'A senha deve ter pelo menos 8 caracteres.')
  .max(72, 'A senha deve ter no máximo 72 caracteres.')
  .regex(/[a-z]/, 'A senha deve conter uma letra minúscula.')
  .regex(/[A-Z]/, 'A senha deve conter uma letra maiúscula.')
  .regex(/\d/, 'A senha deve conter um número.')
  .regex(/[^A-Za-z0-9]/, 'A senha deve conter um caractere especial.')

export const loginSchema = z.object({
  email: emailSchema,
  senha: z.string().min(1, 'Informe sua senha.').max(72, 'A senha deve ter no máximo 72 caracteres.'),
})

export const registerSchema = z.object({
  nome: z.string().trim().min(2, 'Informe seu nome.').max(100, 'O nome deve ter no máximo 100 caracteres.')
    .regex(/^[\p{L}\p{M} '\-.]+$/u, 'O nome contém caracteres inválidos.'),
  email: emailSchema,
  senha: senhaSchema,
})
