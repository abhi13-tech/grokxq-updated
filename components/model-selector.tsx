"use client"

import { useState } from "react"
import { Check, ChevronDown, Zap, Clock, DollarSign } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AVAILABLE_MODELS } from "@/lib/ai/models"

interface ModelSelectorProps {
  selectedModel: string
  onModelChange: (modelId: string) => void
  capability?: string
  provider?: "groq" | "openai" | "all"
  className?: string
}

export function ModelSelector({
  selectedModel,
  onModelChange,
  capability,
  provider = "all",
  className = "",
}: ModelSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)

  const filteredModels = AVAILABLE_MODELS.filter((model) => {
    if (provider !== "all" && model.provider !== provider) return false
    if (capability && !model.capabilities.includes(capability)) return false
    return true
  })

  const selectedModelData = AVAILABLE_MODELS.find((m) => m.id === selectedModel)

  const getSpeedIcon = (speed: string) => {
    switch (speed) {
      case "fast":
        return <Zap className="w-3 h-3 text-green-400" />
      case "medium":
        return <Clock className="w-3 h-3 text-yellow-400" />
      case "slow":
        return <Clock className="w-3 h-3 text-red-400" />
      default:
        return null
    }
  }

  const getProviderColor = (provider: string) => {
    return provider === "openai" ? "bg-green-500/20 text-green-400" : "bg-blue-500/20 text-blue-400"
  }

  return (
    <div className={`relative ${className}`}>
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full justify-between bg-black/20 border-white/10 hover:bg-white/5 text-white"
      >
        <div className="flex items-center gap-2">
          {selectedModelData && (
            <>
              <Badge className={getProviderColor(selectedModelData.provider)}>
                {selectedModelData.provider.toUpperCase()}
              </Badge>
              <span>{selectedModelData.name}</span>
              {getSpeedIcon(selectedModelData.speed)}
            </>
          )}
        </div>
        <ChevronDown className="w-4 h-4" />
      </Button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-black/90 backdrop-blur-xl border border-white/10 rounded-lg shadow-xl z-50 max-h-96 overflow-y-auto">
          {filteredModels.map((model) => (
            <div
              key={model.id}
              onClick={() => {
                onModelChange(model.id)
                setIsOpen(false)
              }}
              className="p-3 hover:bg-white/5 cursor-pointer border-b border-white/5 last:border-b-0"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge className={getProviderColor(model.provider)}>{model.provider.toUpperCase()}</Badge>
                    <span className="font-medium text-white">{model.name}</span>
                    {getSpeedIcon(model.speed)}
                    {selectedModel === model.id && <Check className="w-4 h-4 text-green-400" />}
                  </div>
                  <p className="text-sm text-gray-400 mb-2">{model.description}</p>
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <DollarSign className="w-3 h-3" />${model.pricing.input}/${model.pricing.output}
                    </span>
                    <span>{model.contextLength.toLocaleString()} tokens</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {model.capabilities.map((cap) => (
                  <Badge key={cap} variant="secondary" className="text-xs bg-white/5 text-gray-300">
                    {cap}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
