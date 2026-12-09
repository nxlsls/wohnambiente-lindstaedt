import { Brands, About, Questions, Steps, Visit } from '../components/Sections'
import { Portfolio } from '../components/Portfolio'
import { Hero } from '../components/Hero'
import { Chapters, Statement } from '../components/Chapters'
import { QUESTIONS } from '../content'

export function Home() {
  return (
    <>
      <Hero />
      <Statement />
      <Chapters />
      <Portfolio linkToPage />
      <Brands />
      <Steps />
      <About />
      <Questions items={QUESTIONS} />
      <Visit />
    </>
  )
}
