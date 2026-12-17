import React, { useEffect, useRef, useState } from "react"
import { createRoot } from "react-dom/client"
import axios from "axios"
import { ChefHat, Search, LayoutGrid, List, Clock, Flame, Star, X, ArrowUpRight } from "lucide-react"
import "./style.css"

const levels = { Easy: "Fácil", Medium: "Media", Hard: "Difícil" }

function Rating({ value }) {
  return <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-1 text-sm font-bold">
    <Star size={15} color="#de8a16" fill="#efab30" aria-label="Valoración" />{value.toFixed(1)}
  </span>
}

function RecipeCard({ recipe: r, onOpen }) {
  return <button onClick={onOpen} className="group overflow-hidden rounded-2xl border border-stone-200 bg-white text-left transition hover:shadow-lg">
    <div className="relative aspect-[1.65] overflow-hidden bg-stone-100">
      <img loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-105" src={r.image} alt={r.name}/>
      <div className="absolute right-3 top-3"><Rating value={r.rating}/></div>
    </div>
    <div className="p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-widest text-orange-800">{r.cuisine}</span>
        <span className="rounded-full bg-[#edf3e9] px-3 py-1 text-xs">{levels[r.difficulty]}</span>
      </div>
      <h2 className="my-3 min-h-14 text-2xl font-bold leading-7">{r.name}</h2>
      <div className="flex items-center gap-2 border-t border-stone-100 pt-4 text-sm text-stone-600">
        <Clock size={16}/>{r.prepTimeMinutes+r.cookTimeMinutes} min
        <Flame className="ml-3" size={16}/>{r.caloriesPerServing} kcal
        <ArrowUpRight className="ml-auto" size={19}/>
      </div>
    </div>
  </button>
}

function RecipeTable({ recipes, open }) {
  return <div className="overflow-auto rounded-xl border border-stone-200 bg-white">
    <table className="w-full whitespace-nowrap text-sm">
      <thead className="bg-[#edf3e9]"><tr>
        {["Receta","Cocina","Preparación","Cocción","Dificultad","Por porción","Valoración"].map(label=><th key={label}>{label}</th>)}
      </tr></thead>
      <tbody>{recipes.map(r=><tr key={r.id} className="hover:bg-stone-50">
        <td><button className="flex items-center gap-3 font-bold hover:underline" onClick={()=>open(r)}>
          <img className="size-12 rounded-lg object-cover" src={r.image} loading="lazy" alt=""/>{r.name}
        </button></td>
        <td>{r.cuisine}</td><td>{r.prepTimeMinutes} min</td><td>{r.cookTimeMinutes} min</td>
        <td>{levels[r.difficulty]}</td><td>{r.caloriesPerServing} kcal</td><td><Rating value={r.rating}/></td>
      </tr>)}</tbody>
    </table>
  </div>
}

function Details({ recipe: r, close }) {
  const dialog = useRef(null)
  useEffect(()=>{ dialog.current.showModal() }, [])
  return <dialog ref={dialog} onClose={close} aria-labelledby="title" className="m-auto max-h-[90dvh] w-[94%] max-w-2xl rounded-2xl text-inherit">
    <button className="sticky top-3 float-right mr-3 -mb-12 rounded-full bg-white p-2 shadow" aria-label="Cerrar" onClick={()=>dialog.current.close()}><X/></button>
    <img src={r.image} alt={r.name} className="h-56 w-full object-cover"/>
    <article className="p-6">
      {r.cuisine} · {levels[r.difficulty]} <Rating value={r.rating}/>
      <h2 id="title" className="my-3 text-3xl font-bold">{r.name}</h2>
      <p className="rounded-xl bg-stone-100 p-3 text-sm leading-6">Preparación {r.prepTimeMinutes} min · Cocción {r.cookTimeMinutes} min · {r.caloriesPerServing} kcal por porción</p>
      <h3 className="my-4 text-2xl">Ingredientes</h3>
      <ul className="list-disc pl-5 marker:text-orange-700">{r.ingredients.map((item,i)=><li key={i}>{item}</li>)}</ul>
      <h3 className="my-4 text-2xl">Instrucciones</h3>
      <ol className="list-decimal space-y-3 pl-5 marker:font-bold">{r.instructions.map((step,i)=><li key={i}>{step}</li>)}</ol>
    </article>
  </dialog>
}

function App() {
  const [recipes,setRecipes] = useState([])
  const [status,setStatus] = useState("loading")
  const [query,setQuery] = useState("")
  const [level,setLevel] = useState("")
  const [table,setTable] = useState(false)
  const [selected,open] = useState(null)

  async function load() {
    setStatus("loading")
    try {
      const {data} = await axios.get("https://dummyjson.com/recipes", {params:{limit:0},timeout:15000})
      if (!Array.isArray(data.recipes)) throw new Error("Respuesta inválida")
      setRecipes(data.recipes)
      setStatus("ready")
    } catch {
      setStatus("error")
    }
  }
  useEffect(()=>{ load() }, [])

  const results = recipes.filter(r=>
    (!level || r.difficulty===level) &&
    [r.name,r.cuisine,...r.ingredients].some(value=>value.toLowerCase().includes(query.trim().toLowerCase()))
  )

  return <main className="mx-auto max-w-6xl px-5 pb-12">
    <header className="flex items-center gap-3 border-b border-stone-200 py-5">
      <ChefHat className="rounded-xl bg-[#234b37] p-2 text-white" size={42}/>
      <strong className="text-3xl tracking-tight">Mesa</strong>
    </header>
    <h1 className="mt-10 text-4xl font-bold tracking-tight sm:text-5xl">Recetas del <em className="text-[#ad502f]">mundo</em></h1>
    <form role="search" onSubmit={e=>e.preventDefault()} className="my-7 flex flex-wrap gap-3">
      <label className="flex min-w-56 flex-1 items-center gap-3 rounded-xl border border-stone-300 bg-white px-4">
        <Search size={20}/><input type="search" aria-label="Buscar recetas" className="w-full py-3" placeholder="Buscar por receta, cocina o ingrediente" value={query} onChange={e=>setQuery(e.target.value)}/>
      </label>
      <select aria-label="Dificultad" className="rounded-xl border border-stone-300 bg-white p-3" value={level} onChange={e=>setLevel(e.target.value)}>
        <option value="">Todas las dificultades</option>
        {Object.keys(levels).filter(key=>recipes.some(r=>r.difficulty===key)).map(key=><option key={key} value={key}>{levels[key]}</option>)}
      </select>
      <div className="flex rounded-xl border border-stone-300 bg-white p-1">
        {[LayoutGrid,List].map((Icon,i)=><button key={i} type="button" aria-label={i?"Tabla":"Tarjetas"} aria-pressed={table===Boolean(i)} onClick={()=>setTable(Boolean(i))} className="rounded-lg p-2 aria-pressed:bg-[#234b37] aria-pressed:text-white"><Icon size={20}/></button>)}
      </div>
    </form>
    {status==="loading" && <p role="status">Cargando recetas…</p>}
    {status==="error" && <p role="alert">No se pudieron cargar las recetas. <button className="underline" onClick={load}>Reintentar</button></p>}
    {status==="ready" && <>
      <p className="mb-4 text-sm text-stone-600" aria-live="polite">{results.length} {results.length===1?"receta":"recetas"}</p>
      {!results.length ? <p>Sin coincidencias. <button className="underline" onClick={()=>{setQuery("");setLevel("")}}>Limpiar filtros</button></p>
      : table ? <RecipeTable recipes={results} open={open}/>
      : <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{results.map(r=><RecipeCard key={r.id} recipe={r} onOpen={()=>open(r)}/>)}</section>}
    </>}
    {selected && <Details recipe={selected} close={()=>open(null)}/>}
  </main>
}

createRoot(document.getElementById("root")).render(<App/>)
