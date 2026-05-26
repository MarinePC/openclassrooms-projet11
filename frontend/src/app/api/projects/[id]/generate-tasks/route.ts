//src/app/api/projects/[id]/generate-tasks/route.ts


import { NextRequest, NextResponse } from 'next/server'
import { Document, VectorStoreIndex, Settings } from 'llamaindex'
import { MistralAI, MistralAIEmbedding } from '@llamaindex/mistral'

const API_URL = 'http://localhost:8000'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const token = request.cookies.get('token')?.value
  if (!token) return NextResponse.json({ success: false }, { status: 401 })

  try {
    const { prompt } = await request.json()
    if (!prompt) {
      return NextResponse.json({ success: false, message: 'Prompt manquant' }, { status: 400 })
    }

    // charger tasks du projet
    const tasksRes = await fetch(`${API_URL}/projects/${id}/tasks`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    const tasksData = await tasksRes.json()
    const existingTasks = tasksData.data?.tasks || []

    // convertir tasks en LlamaIndex
    const documents = existingTasks.length > 0
      ? existingTasks.map((task: { title: string; description?: string; status: string }) =>
          new Document({
            text: `Titre: ${task.title}\nDescription: ${task.description || 'Aucune description'}\nStatut: ${task.status}`,
          })
        )
      : [new Document({ text: 'Aucune tâche existante dans ce projet.' })]

    // config LlamaIndex avec Mistral
    Settings.llm = new MistralAI({
      apiKey: process.env.MISTRAL_API_KEY!,
      model: 'mistral-small-latest',
    })

    Settings.embedModel = new MistralAIEmbedding({
      apiKey: process.env.MISTRAL_API_KEY!,
    })

    // créer index vectoriel et query engine
    const index = await VectorStoreIndex.fromDocuments(documents)
    const queryEngine = index.asQueryEngine()

    // générer les tasks avec le contexte
    const fullPrompt = `
      Tu es un assistant de gestion de projet.
      En te basant sur les tâches existantes du projet et la demande ci-dessous,
      génère une liste de nouvelles tâches pertinentes et complémentaires.
      
      Demande: ${prompt}
      
      Réponds UNIQUEMENT avec un JSON valide, sans texte avant ou après, dans ce format exact:
      {"tasks": [{"title": "Titre de la tâche", "description": "Description courte"}, ...]}
      
      Génère entre 3 et 5 tâches maximum.
    `

    const response = await queryEngine.query({ query: fullPrompt })
    const responseText = response.toString()

    // rep JSON
    const jsonMatch = responseText.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      return NextResponse.json(
        { success: false, message: 'Réponse IA invalide' },
        { status: 500 }
      )
    }

    const parsed = JSON.parse(jsonMatch[0])
    return NextResponse.json({ success: true, tasks: parsed.tasks })

  } catch (error) {
    console.error('Erreur génération IA:', error)
    return NextResponse.json(
      { success: false, message: 'Erreur lors de la génération' },
      { status: 500 }
    )
  }
}