import { useEffect, useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/dialog'
import { Field } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { maskDocument, maskPhone } from '@/lib/format'
import { ApiError } from '@/services/api'
import { customersService } from '@/services/customers'
import type { Customer } from '@/types'

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const blank = { name: '', phone: '', email: '', document: '', address: '' }

function valuesFor(customer?: Customer | null, initial?: { name?: string; phone?: string }) {
  if (customer) {
    return {
      name: customer.name,
      phone: customer.phone ?? '',
      email: customer.email ?? '',
      document: customer.document ?? '',
      address: customer.address ?? '',
    }
  }
  return { ...blank, ...initial }
}

/** Cadastro e edição de cliente. Com `customer`, o formulário edita o cadastro existente. */
export function ClientFormModal({
  open,
  onOpenChange,
  onSaved,
  initial,
  customer,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  onSaved: (c: Customer) => void
  /** Valores iniciais (ex.: cliente sugerido pela IA). */
  initial?: { name?: string; phone?: string }
  /** Cliente a editar. Sem ele, cria um novo. */
  customer?: Customer | null
}) {
  const editing = !!customer
  const [v, setV] = useState(() => valuesFor(customer, initial))
  const [errors, setErrors] = useState<Partial<typeof v & { form: string }>>({})
  const [saving, setSaving] = useState(false)

  // Cada abertura parte dos dados atuais do cliente (ou do formulário em branco).
  useEffect(() => {
    if (open) {
      setV(valuesFor(customer, initial))
      setErrors({})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, customer?.id])

  async function submit(e: FormEvent) {
    e.preventDefault()
    const n: typeof errors = {}
    if (v.name.trim().length < 2) n.name = 'Informe o nome.'
    // Na edição o telefone é opcional; no cadastro rápido continua obrigatório.
    if (v.phone.trim() ? v.phone.replace(/\D/g, '').length < 10 : !editing) n.phone = 'Informe um telefone válido.'
    if (v.email && !emailRe.test(v.email)) n.email = 'E-mail inválido.'
    const docDigits = v.document.replace(/\D/g, '')
    if (v.document.trim() && docDigits.length !== 11 && docDigits.length !== 14) n.document = 'Informe um CPF (11 dígitos) ou CNPJ (14 dígitos).'
    setErrors(n)
    if (Object.keys(n).length) return

    setSaving(true)
    try {
      const saved = editing
        ? await customersService.update(customer!.id, {
            name: v.name.trim(),
            phone: v.phone.trim() || null,
            email: v.email.trim() || null,
            document: v.document.trim() || null,
            address: v.address.trim() || null,
          })
        : await customersService.create({
            name: v.name.trim(),
            phone: v.phone.trim(),
            ...(v.email.trim() ? { email: v.email.trim() } : {}),
            ...(v.document.trim() ? { document: v.document.trim() } : {}),
            ...(v.address.trim() ? { address: v.address.trim() } : {}),
          })
      if (!editing) setV(blank)
      onSaved(saved)
      onOpenChange(false)
    } catch (err) {
      if (err instanceof ApiError && err.status === 400 && err.details?.length) {
        setErrors({
          name: err.fieldMessage('name'),
          phone: err.fieldMessage('phone'),
          email: err.fieldMessage('email'),
          document: err.fieldMessage('document'),
          address: err.fieldMessage('address'),
        })
      } else {
        setErrors({ form: err instanceof ApiError ? err.message : 'Não foi possível salvar o cliente.' })
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={editing ? 'Editar cliente' : 'Novo cliente'}
      description={editing ? 'Atualize os dados do cadastro.' : 'Nome e telefone bastam. CPF/CNPJ e endereço são opcionais.'}
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        {errors.form && (
          <div role="alert" className="bg-destructive/10 text-destructive rounded-md px-3 py-2 text-sm">
            {errors.form}
          </div>
        )}
        <Field label="Nome" htmlFor="cf-name" error={errors.name} required>
          <Input id="cf-name" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Telefone" htmlFor="cf-phone" error={errors.phone} required={!editing}>
            <Input id="cf-phone" inputMode="tel" maxLength={15} value={v.phone} onChange={(e) => setV({ ...v, phone: maskPhone(e.target.value) })} placeholder="(11) 90000-0000" />
          </Field>
          <Field label="E-mail (opcional)" htmlFor="cf-email" error={errors.email}>
            <Input id="cf-email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} />
          </Field>
        </div>
        <Field label="CPF/CNPJ (opcional)" htmlFor="cf-document" error={errors.document}>
          <Input id="cf-document" inputMode="numeric" maxLength={18} value={v.document} onChange={(e) => setV({ ...v, document: maskDocument(e.target.value) })} placeholder="000.000.000-00" />
        </Field>
        <Field label="Endereço (opcional)" htmlFor="cf-address" error={errors.address}>
          <Input id="cf-address" maxLength={300} value={v.address} onChange={(e) => setV({ ...v, address: e.target.value })} placeholder="Rua, número, bairro, cidade" />
        </Field>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button type="submit" disabled={saving}>{editing ? 'Salvar alterações' : 'Salvar cliente'}</Button>
        </div>
      </form>
    </Modal>
  )
}
