'use client'
import { useId, useState } from 'react'
import Image from 'next/image'
import Link from '@/components/LocalizedLink'
import type { Car, RentalPeriod } from '@/lib/types'
import { carHref, monthlyCarHref } from '@/lib/catalogue'
import { T, Price } from './RegionalProvider'
import EnquiryForm from './EnquiryForm'

export default function BookingForm({
  cars,
  initialCar,
  initialStart,
  initialEnd,
  initialLocation,
  initialNotes,
  initialPeriod = 'daily',
}: {
  cars: Car[]
  initialCar?: Car
  initialStart?: string
  initialEnd?: string
  initialLocation?: string
  initialNotes?: string
  initialPeriod?: RentalPeriod
}) {
  const list = useId()
  const [name, setName] = useState(initialCar?.name || '')
  const car = cars.find((c) => c.name === name)
  const dates = [initialStart, initialEnd]
    .filter((d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d))
    .join(' – ')
  const notes = [
    initialNotes,
    dates,
    typeof initialLocation === 'string' ? initialLocation.slice(0, 120) : '',
  ]
    .filter(Boolean)
    .join(' · ')
  return (
    <div className="z-book-grid">
      <EnquiryForm kind="rental" vehicle={name} plan={initialPeriod} notes={notes}>
        <label className="z-field">
          <T>Vehicle (optional)</T>
          <input
            list={list}
            name="vehicle"
            autoComplete="off"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={160}
          />
        </label>
        <datalist id={list}>
          {cars.map((c) => (
            <option key={c.id} value={c.name} />
          ))}
        </datalist>
      </EnquiryForm>
      <aside className="z-book-summary">
        <p className="z-kicker">
          <T>Your selection</T>
        </p>
        {car ? (
          <>
            {car.featuredImage && (
              <div style={{ position: 'relative', aspectRatio: '1.5', marginTop: 20 }}>
                <Image
                  src={car.featuredImage}
                  alt={car.name}
                  fill
                  sizes="(max-width:800px) 100vw,40vw"
                  style={{ objectFit: 'cover' }}
                />
              </div>
            )}
            <h2>{car.name}</h2>
            <Link
              href={initialPeriod === 'monthly' ? monthlyCarHref(car) : carHref(car)}
              className="z-text-link"
            >
              <T>View vehicle details</T>
            </Link>
            <dl>
              <div>
                <dt>
                  <T>{initialPeriod === 'monthly' ? '30-day rate' : 'Daily rate'}</T>
                </dt>
                <dd>
                  {car.pricing[initialPeriod] ? (
                    <Price amount={car.pricing[initialPeriod]!} />
                  ) : (
                    <T>On request</T>
                  )}
                </dd>
              </div>
            </dl>
          </>
        ) : (
          <p className="z-note">
            <T>Choose a vehicle to see its details.</T>
          </p>
        )}
        <p className="z-note">
          <T>
            Your request is subject to availability and a confirmed quote. No payment is taken on
            this website.
          </T>
        </p>
      </aside>
    </div>
  )
}
