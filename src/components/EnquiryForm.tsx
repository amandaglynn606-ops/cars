'use client'
import { useState, useRef, type FormEvent, type ReactNode } from 'react'
import PhoneField from './PhoneField'
import { T } from './RegionalProvider'
import Icon from './Icon'
import Link from './LocalizedLink'

export default function EnquiryForm({
  kind,
  vehicle = '',
  plan = '',
  notes = '',
  children,
}: {
  kind: 'rental' | 'contact' | 'business' | 'consignment'
  vehicle?: string
  plan?: string
  notes?: string
  children?: ReactNode
}) {
  const pending = useRef(false)
  const [status, setStatus] = useState('ready')
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (pending.current) return
    const form = e.currentTarget
    const data = new FormData(form)
    const field = (key: string) => String(data.get(key) || '').trim()
    const code = field('countryCode')
    pending.current = true
    setStatus('busy')
    try {
      const response = await fetch(
        'https://zavi-rental-inquiries.powerhaus-preview.workers.dev/api/inquiries',
        {
          method: 'POST',
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            kind,
            name: field('name'),
            email: field('email'),
            phone: field('phone'),
            code: code === 'other' ? field('customCountryCode') : code,
            vehicle: vehicle.trim(),
            plan,
            message: field('message'),
            page: window.location.pathname,
            website: field('website'),
          }),
          signal: AbortSignal.timeout(20000),
        },
      )
      const result = await response.json()
      if (response.ok && result.ok === true) {
        setStatus('sent')
        return
      }
      if (result.error === 'phone' || result.error === 'email') {
        setStatus(result.error)
        form
          .querySelector<HTMLInputElement>(
            result.error === 'phone' ? '[name="nationalPhone"]' : '[name="email"]',
          )
          ?.focus()
      } else setStatus(response.status === 400 ? 'invalid' : 'error')
    } catch {
      setStatus('error')
    } finally {
      pending.current = false
    }
  }
  if (status === 'sent')
    return (
      <div className="z-quick-success" role="status">
        <Icon name="check" size={28} />
        <p>
          <T>Thank you for getting in touch.</T>
        </p>
      </div>
    )
  return (
    <form className="z-quick-enquiry" method="post" onSubmit={submit} aria-busy={status === 'busy'}>
      <input type="text" hidden tabIndex={-1} name="website" autoComplete="off" />
      <label className="z-field">
        <span>
          <T>Full name</T> *
        </span>
        <input name="name" autoComplete="name" required maxLength={120} pattern=".*\p{L}.*" />
      </label>
      <label className="z-field">
        <span>
          <T>Email</T> *
        </span>
        <input
          type="email"
          name="email"
          autoComplete="email"
          autoCapitalize="none"
          required
          maxLength={200}
          dir="ltr"
        />
      </label>
      <PhoneField />
      {children}
      <label className="z-field">
        <T>Message (optional)</T>
        <textarea name="message" rows={2} maxLength={1000} defaultValue={notes} />
      </label>
      <small className="z-note">
        <T>HyperHive receives your enquiry for Zavi.</T>{' '}
        <Link href="/privacy">
          <T>Privacy notice</T>
        </Link>
      </small>
      {['phone', 'email', 'invalid', 'error'].includes(status) && (
        <p className="z-error" role="alert">
          <T>
            {status === 'phone'
              ? 'Check the country code and phone number.'
              : status === 'email'
                ? 'Check your email address.'
                : status === 'invalid'
                  ? 'Check your details and remove any links.'
                  : 'Unable to send. Please try again.'}
          </T>
        </p>
      )}
      <button className="z-button" disabled={status === 'busy'} type="submit">
        <T>{status === 'busy' ? 'Sending request…' : 'Send enquiry'}</T>
        <Icon name="arrow" />
      </button>
    </form>
  )
}
