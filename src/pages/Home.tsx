import { Brands, About, Questions, Steps, Visit } from '../components/Sections'
import { Portfolio } from '../components/Portfolio'
import { Hero } from '../components/Hero'
import { Services } from '../components/Services'
import { QUESTIONS } from '../content'

export function Home() {
  return (
    <>
      <Hero />
      <Services />
      <Portfolio linkToPage />
      <Brands />
      <Steps />
      <About />
      <Questions items={QUESTIONS} />
      <Visit />
    </>
  )
}
