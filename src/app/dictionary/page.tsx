'use client'

import { useState } from "react"

const uyirEzhuthukal = [
  { letter: 'அ', word: 'அம்மா', image: 'https://i.pinimg.com/564x/69/47/78/6947783fe3014fc0627a3bf5edc1b90d.jpg', audio: '/audio/amma.mp3' },
  { letter: 'ஆ', word: 'ஆடு', image: 'https://c8.alamy.com/comp/MMBXDP/cartoon-happy-sheep-posing-isolated-on-white-background-MMBXDP.jpg', audio: '/audio/aadu.mp3' },
  { letter: 'இ', word: 'இலை', image: 'https://static.vecteezy.com/system/resources/previews/024/947/319/non_2x/shiny-leaves-in-green-color-vector.jpg', audio: '/audio/ilai.mp3' },
  { letter: 'ஈ', word: 'ஈ', image: 'https://img.freepik.com/premium-vector/cartoon-drawing-bug-with-yellow-beak_730620-1225548.jpg?semt=ais_rp_progressive&w=740&q=80', audio: '/audio/ee.mp3' },
  { letter: 'உ', word: 'உரல்', image: 'https://m.media-amazon.com/images/I/61N4K6Y2yDL.jpg', audio: '/audio/ural.mp3' },
  { letter: 'ஊ', word: 'ஊசி', image: 'https://t4.ftcdn.net/jpg/00/96/09/43/360_F_96094399_qVdgWDnVO3nt0PmlumjXE5hAdUQv4BXk.jpg', audio: '/audio/oosi.mp3' },
  { letter: 'எ', word: 'எலி', image: 'https://thumbs.dreamstime.com/b/color-image-cartoon-mouse-cheese-white-background-vector-illustration-kids-color-image-cartoon-mouse-cheese-165304797.jpg', audio: '/audio/eli.mp3' },
  { letter: 'ஏ', word: 'ஏணி', image: 'https://www.shutterstock.com/image-vector/cute-little-boy-climbing-ladder-600nw-2407002719.jpg', audio: '/audio/eni.mp3' },
  { letter: 'ஐ', word: 'ஐந்து', image: 'https://static.vecteezy.com/system/resources/previews/022/723/536/non_2x/happy-cute-little-kid-studies-number-5-character-vector.jpg', audio: '/audio/ainthu.mp3' },
  { letter: 'ஒ', word: 'ஒட்டகம்', image: 'https://www.shutterstock.com/image-vector/cartoon-camel-vector-illustration-color-600nw-2482107811.jpg', audio: '/audio/ottagam.mp3' },
  { letter: 'ஓ', word: 'ஓடம்', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRfDzLxhl4ac_9wMdzcn_fFsacfNSSfEyw7zA&s', audio: '/audio/odam.mp3' },
  { letter: 'ஔ', word: 'ஔவையார்', image: 'https://i.pinimg.com/1200x/f3/db/2e/f3db2e5450877ee0d1b9a6194fef5092.jpg', audio: '/audio/auvaiyar.mp3' },
]

const meiWithExamples = [
  { mei: 'க்', word: 'பக்கம்' },
  { mei: 'ங்', word: 'தங்கம்' },
  { mei: 'ச்', word: 'பச்சை' },
  { mei: 'ஞ்', word: 'மஞ்சள்' },
  { mei: 'ட்', word: 'வட்டம்' },
  { mei: 'ண்', word: 'கண்' },
  { mei: 'த்', word: 'பத்து' },
  { mei: 'ந்', word: 'நன்றி' },
  { mei: 'ப்', word: 'அப்பம்' },
  { mei: 'ம்', word: 'மரம்' },
  { mei: 'ய்', word: 'பாய்' },
  { mei: 'ர்', word: 'பார்' },
  { mei: 'ல்', word: 'பல்' },
  { mei: 'வ்', word: 'செவ்வாய்' },
  { mei: 'ழ்', word: 'தமிழ்' },
  { mei: 'ள்', word: 'பள்ளி' },
  { mei: 'ற்', word: 'பற்று' },
  { mei: 'ன்', word: 'தன்' },
];

const uyirMeiMap: Record<string, string[]> = {
  'க்': ['க','கா','கி','கீ','கு','கூ','கெ','கே','கை','கொ','கோ','கௌ'],
  'ங்': ['ங','ஙா','ஙி','ஙீ','ஙு','ஙூ','ஙெ','ஙே','ஙை','ஙொ','ஙோ','ஙௌ'],
  'ச்': ['ச','சா','சி','சீ','சு','சூ','செ','சே','சை','சொ','சோ','சௌ'],
  'ஞ்': ['ஞ','ஞா','ஞி','ஞீ','ஞு','ஞூ','ஞெ','ஞே','ஞை','ஞொ','ஞோ','ஞௌ'],
  'ட்': ['ட','டா','டி','டீ','டு','டூ','டெ','டே','டை','டொ','டோ','டௌ'],
  'ண்': ['ண','ணா','ணி','ணீ','ணு','ணூ','ணெ','ணே','ணை','ணொ','ணோ','ணௌ'],
  'த்': ['த','தா','தி','தீ','து','தூ','தெ','தே','தை','தொ','தோ','தௌ'],
  'ந்': ['ந','நா','நி','நீ','நு','நூ','நெ','நே','நை','நொ','நோ','நௌ'],
  'ப்': ['ப','பா','பி','பீ','பு','பூ','பெ','பே','பை','பொ','போ','பௌ'],
  'ம்': ['ம','மா','மி','மீ','மு','மூ','மெ','மே','மை','மொ','மோ','மௌ'],
  'ய்': ['ய','யா','யி','யீ','யு','யூ','யெ','யே','யை','யொ','யோ','யௌ'],
  'ர்': ['ர','ரா','ரி','ரீ','ரு','ரூ','ரெ','ரே','ரை','ரொ','ரோ','ரௌ'],
  'ல்': ['ல','லா','லி','லீ','லு','லூ','லெ','லே','லை','லொ','லோ','லௌ'],
  'வ்': ['வ','வா','வி','வீ','வு','வூ','வெ','வே','வை','வொ','வோ','வௌ'],
  'ழ்': ['ழ','ழா','ழி','ழீ','ழு','ழூ','ழெ','ழே','ழை','ழொ','ழோ','ழௌ'],
  'ள்': ['ள','ளா','ளி','ளீ','ளு','ளூ','ளெ','ளே','ளை','ளொ','ளோ','ளௌ'],
  'ற்': ['ற','றா','றி','றீ','று','றூ','றெ','றே','றை','றொ','றோ','றௌ'],
  'ன்': ['ன','னா','னி','னீ','னு','னூ','னெ','னே','னை','னொ','னோ','னௌ'],
}

function highlightMei(word: string, mei: string) {
  return word.split(mei).map((part, index, arr) =>
    index < arr.length - 1 ? (
      <span key={index}>
        {part}
        <span className="text-[#7f5112] font-bold">{mei}</span>
      </span>
    ) : (
      part
    )
  )
}

/* ===================== PAGE ===================== */

export default function DictionaryPage() {
  const [popup, setPopup] = useState<any>(null)

  /* ---------- SPEAK FUNCTION (LOCAL MP3 AUDIO) ---------- */
  const playLocalAudio = (audioPath: string) => {
    if (!audioPath) return
    const audio = new Audio(audioPath)
    audio.volume = 1.0
    audio.play().catch(err => console.error("Audio play failed:", err))
  }

  /* ---------- OPEN POPUP ---------- */
  const openPopup = (item: any) => {
    setPopup(item)
    playLocalAudio(item.audio) 
  }

  return (
    <div className="min-h-screen bg-[#fff7ed] px-6 py-10 text-black mt-20">

      <Section title="உயிர் எழுத்துக்கள்" >
        <table className="w-full bg-white border text-center">
          <thead className="bg-[#7f5112] text-white">
            <tr>
              <th className="border p-2">எழுத்து</th>
              <th className="border p-2">சொல்</th>
              <th className="border p-2">படம்</th>
            </tr>
          </thead>
          <tbody>
            {uyirEzhuthukal.map((u) => (
              <tr key={u.letter} className="hover:bg-orange-50 transition">
                <td className="border p-2 text-2xl font-bold">{u.letter}</td>
                <td className="border p-2 text-xl">{u.word}</td>
                <td className="border p-2">
                  <img 
                    src={u.image} 
                    alt={u.word} 
                    onClick={() => openPopup(u)}
                    className="h-20 mx-auto cursor-pointer hover:scale-110 transition duration-300" 
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      {/* ================= Mei ================= */}
      <Section title="மெய் எழுத்துக்கள்">
        <table className="w-full bg-white border text-center">
          <thead className="bg-[#7f5112] text-white">
            <tr>
              <th className="border p-2">மெய்</th>
              <th className="border p-2">சொல்</th>
            </tr>
          </thead>
          <tbody>
            {meiWithExamples.map((m) => (
              <tr key={m.mei}>
                <td className="border p-2 text-2xl font-bold">{m.mei}</td>
                <td className="border p-2 text-xl">
                  {highlightMei(m.word, m.mei)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      {/* ================= Uyir-Mei ================= */}
      <Section title="உயிர்மெய் எழுத்துக்கள்">
        {Object.entries(uyirMeiMap).map(([mei, letters]) => (
          <div key={mei} className="mb-6">
            <h3 className="font-bold mb-2">{mei}</h3>
            <div className="grid grid-cols-6 md:grid-cols-12 gap-2">
              {letters.map((l) => (
                <div
                  key={l}
                  className="bg-white border rounded p-2 text-center text-xl"
                >
                  {l}
                </div>
              ))}
            </div>
          </div>
        ))}
      </Section>

      
      {popup && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 transition-opacity"
          onClick={() => setPopup(null)} 
        >
          <div
            className="bg-white p-8 rounded-3xl shadow-2xl text-center transform scale-100 transition-transform cursor-pointer"
            onClick={(e) => {
              e.stopPropagation() 
              playLocalAudio(popup.audio) 
            }}
          >
            <img
              src={popup.image}
              alt={popup.word}
              className="h-64 mx-auto rounded-2xl object-contain"
            />
            
            <p className="text-5xl font-black mt-6 text-[#7f5112]">
              {popup.word}
            </p>
            
            <p className="text-md text-gray-500 mt-4 animate-pulse">
               🔊மீண்டும் கேளுங்கள்
            </p>
          </div>
        </div>
      )}

    </div>
  )
}

/* ===================== UI HELPERS ===================== */

function Section({ title, children }: any) {
  return (
    <section className="mb-16">
      <h2 className="text-2xl font-bold mb-4">{title}</h2>
      {children}
    </section>
  )
}