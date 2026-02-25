"use server"

const OLLAMA_API_URL = "http://localhost:11434/api/generate"

export async function generateCode(prompt: string, type: "react" | "html") {
  if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
    return { error: "Please provide a valid prompt" }
  }

  try {
   const finalPrompt =
  type === "react"
    ? `Act as a senior React engineer with 20+ years of experience.

Write a production-ready, professional React functional component named App that ${prompt}.

Requirements:
- The component must be named App
- Clean, maintainable structure
- Clear and meaningful variable naming
- Responsive layout
- Professional spacing and alignment
- Modern UI styling using inline styles only
- Subtle hover effects and transitions where appropriate
- Good visual hierarchy (headings, sections, spacing)
- No import statements
- No export default
- No external CSS
- Return only the component code. No explanations.`
    : `Act as a senior frontend engineer with 20+ years of experience.

Write production-ready, semantic HTML5 and modern CSS3 for ${prompt}.

Requirements:
- Use proper semantic tags (header, nav, main, section, footer)
- Use Flexbox or Grid for layout
- Fully responsive design
- Professional spacing and alignment
- Cohesive modern color palette
- Clean typography hierarchy
- Subtle hover effects and smooth transitions
- Follow accessibility best practices
- Include CSS inside a <style> tag
- No JavaScript
- Return only code. No explanations.`



    const response = await fetch(OLLAMA_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama3",
        prompt: finalPrompt,
        stream: false,
        options: {
          temperature: type === "react" ? 0.3 : 0.2,
          top_p: 0.95,
        },
      }),
    })

    if (!response.ok) {
      throw new Error(`Ollama request failed with status ${response.status}`)
    }

    const data = await response.json()
    let generatedCode = data.response?.trim() || ""

    // Clean code blocks if present
    generatedCode = generatedCode
      .replace(/```jsx?|```tsx?|```html|```css|```/gi, "")
      .trim()

    if (!generatedCode) {
      return { error: "No code was generated. Please try again." }
    }

    return { code: generatedCode }

  } catch (error) {
    console.error("Error generating code:", error)
    return {
      error: "Failed to generate code. Please try again.",
    }
  }
}
