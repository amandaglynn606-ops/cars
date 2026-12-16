import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import ts from 'typescript'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { moduleURL } from './load-module.mjs'
const require = createRequire(import.meta.url)
const dataURL = (source) => 'data:text/javascript;base64,' + Buffer.from(source).toString('base64')
const reactURL = pathToFileURL(require.resolve('react')).href
const replacements = {
  react: reactURL,
  'react/jsx-runtime': pathToFileURL(require.resolve('react/jsx-runtime')).href,
  'next/navigation': dataURL('export const useRouter=()=>({push:()=>{}})'),
  'next/image': dataURL(
    `import React from ${JSON.stringify(reactURL)};export default function Image({src,alt}){return React.createElement('img',{src,alt})}`,
  ),
  'next/link': dataURL(
    `import React from ${JSON.stringify(reactURL)};export default function Link({children,...props}){return React.createElement('a',props,children)}`,
  ),
  './Icon': dataURL('export default function Icon(){return null}'),
  './WhatsappIcon': dataURL('export default function Icon(){return null}'),
  './RegionalProvider': dataURL(
    'export const T=({children})=>children; export const Price=({amount})=>amount; export const useRegional=()=>({t:value=>value})',
  ),
  './BookingContactProvider': dataURL(
    'export const useBookingContact=()=>({contact:globalThis.bookingTestContact||null,setContact:()=>{}})',
  ),
  '@/lib/catalogue': await moduleURL('src/lib/catalogue.ts'),
  '@/lib/whatsapp': await moduleURL('src/lib/whatsapp.ts', {
    './config': await moduleURL('src/lib/config.ts'),
    './format': await moduleURL('src/lib/format.ts'),
  }),
}
replacements['@/components/LocalizedNavigation'] = replacements['next/navigation']
replacements['@/components/LocalizedLink'] = replacements['next/link']
replacements['@/components/RegionalProvider'] = replacements['./RegionalProvider']
async function component(file) {
  let source = ts.transpileModule(await readFile(file, 'utf8'), {
    compilerOptions: {
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText
  for (const [from, to] of Object.entries(replacements))
    source = source
      .replaceAll("from '" + from + "'", "from '" + to + "'")
      .replaceAll('from "' + from + '"', 'from "' + to + '"')
  return (await import(dataURL(source))).default
}
const PhoneField = await component('src/components/PhoneField.tsx')
// Use the actual shared phone component when rendering the enquiry forms.
globalThis.bookingTestPhoneField = PhoneField
replacements['./PhoneField'] = dataURL('export default globalThis.bookingTestPhoneField')

replacements['./LocalizedLink'] = replacements['next/link']
globalThis.bookingTestEnquiry = await component('src/components/EnquiryForm.tsx')
replacements['./EnquiryForm'] = dataURL('export default globalThis.bookingTestEnquiry')
const Reserve = await component('src/components/ReserveVehicle.tsx')
const Booking = await component('src/components/BookingForm.tsx')
const Partner = await component('src/components/PartnershipForm.tsx')
const [car] = JSON.parse(await readFile('data/fleet.json', 'utf8'))
for (const [view, component, props] of [
  ['vehicle', Reserve, { car }],
  ['booking', Booking, { cars: [car], initialCar: car }],
  ['direct enquiry', Booking, { cars: [car] }],
  ['contact', globalThis.bookingTestEnquiry, { kind: 'contact' }],
  ['agency', Partner, { initialType: 'business' }],
  ['consignment', Partner, { initialType: 'consignment' }],
]) {
  test(
    view + ' collects required contact details in one step with an international calling code',
    () => {
      const html = renderToStaticMarkup(React.createElement(component, props))
      assert.equal(html.split('<form ').length, 2)
      for (const field of ['name', 'email', 'countryCode', 'nationalPhone']) {
        assert.equal(html.split('name="' + field + '"').length, 2)
        const control = html.match(new RegExp('<(?:input|select) [^>]*name="' + field + '"[^>]*>'))
        assert.ok(control?.[0].includes('required'), field)
      }
      assert.match(html, /name="phone"/)
      assert.ok(
        html.includes('name="message"') &&
          !html.split('name="message"')[1].split('>')[0].includes('required'),
      )
      assert.doesNotMatch(html, /type="date"|name="location"|type="file"|Continue to reservation/)
      assert.ok(html.includes('Send enquiry'))
      if (view === 'booking') assert.ok(html.includes(car.name))
    },
  )
}
