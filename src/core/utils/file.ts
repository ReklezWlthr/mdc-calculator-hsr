export const saveFile = (blob: Blob, suggestedName: string) => {
  const blobURL = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = blobURL
  a.download = suggestedName
  a.style.display = 'none'
  document.body.append(a)
  a.click()
  // Revoke the blob URL and remove the element.
  setTimeout(() => {
    URL.revokeObjectURL(blobURL)
    a.remove()
  }, 1000)
}

/** Hands over a chosen JSON file's contents. `onFail` also covers `onRead` throwing on the wrong kind of file. */
export const readJsonFile = (
  input: HTMLInputElement,
  onRead: (text: string, json: any) => void,
  onFail: () => void,
) => {
  const file = input.files[0]
  // emptied, so that choosing the same file again is still a change
  input.value = ''
  if (!file) return
  const reader = new FileReader()
  reader.addEventListener('load', (event) => {
    const text = event.target.result.toString()
    try {
      onRead(text, JSON.parse(text))
    } catch {
      onFail()
    }
  })
  reader.readAsText(file)
}
