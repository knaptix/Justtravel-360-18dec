import { ArrowRight, MapPin, Search } from 'lucide-react'

export function TripFinder({ values = {} }: { values?: Record<string, string | string[] | undefined> }) {
  const value = (name: string) => typeof values[name] === 'string' ? values[name] as string : ''
  return <div className="finder wrap"><div className="finder-heading"><div><span className="eyebrow">WHERE TO NEXT?</span><h2>Find a trip that feels like you.</h2></div><p>A little inspiration is all it takes.</p></div><form action="/trips" className="finder-form">
    <label><span>DESTINATION</span><div><MapPin size={17}/><select name="destination" defaultValue={value('destination')}><option value="">Anywhere, really</option><option>Andaman</option><option>Almaty</option><option>Australia</option><option>Azerbaijan</option><option>Bali</option><option>Japan</option><option>Kashmir</option><option>Singapore</option><option>Spiti</option><option>Sri Lanka</option><option>Thailand</option></select></div></label>
    <label><span>TRAVEL STYLE</span><div><select name="style" defaultValue={value('style')}><option value="">Any adventure</option><option>Beach</option><option>Mountains</option><option>Adventure</option><option>Road Trip</option><option>Culture</option><option>Romance</option></select></div></label>
    <label><span>DURATION</span><div><select name="duration" defaultValue={value('duration')}><option value="">Any length</option><option value="5">Up to 5 days</option><option value="7">Up to 7 days</option><option value="10">Up to 10 days</option></select></div></label>
    <button type="submit"><Search size={17}/> Find my trip <ArrowRight size={16}/></button>
  </form></div>
}
