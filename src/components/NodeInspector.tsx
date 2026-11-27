import { Plus, Trash2 } from 'lucide-react';
import { PRESET_RECIPES } from '../engine/presets';
import type {
  CanvasNode,
  DataFlowMode,
  FleshAccent,
  FleshLayout,
  FleshMotion,
  ReanimateTarget,
  RecipeId,
  StateVarDefinition,
} from '../types/necrospec';

interface NodeInspectorProps {
  node: CanvasNode | null;
  onUpdateNode: (updated: CanvasNode) => void;
  onApplyPreset: (recipeId: Exclude<RecipeId, 'custom'>) => void;
}

export function NodeInspector({
  node,
  onUpdateNode,
  onApplyPreset,
}: NodeInspectorProps) {
  if (!node) {
    return (
      <section
        aria-label="Node Inspector"
        className="border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D0F17] p-5 flex items-center justify-center min-h-[220px]"
      >
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Select any node on the canvas to inspect and edit its parameters.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-label="Node Inspector"
      className="border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D0F17] p-4 lg:p-5 overflow-y-auto lg:max-h-[340px]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-white/10">
        <div className="flex items-center gap-3 min-w-0">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
            {node.label}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
            Type: {node.type}
          </span>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <span className="whitespace-nowrap">Node Label</span>
          <input
            type="text"
            value={node.label}
            onChange={(e) => onUpdateNode({ ...node, label: e.target.value })}
            className="w-40 px-2.5 py-1 text-xs rounded-md border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#121521] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
          />
        </label>
      </div>

      {/* SPARK INSPECTOR */}
      {node.type === 'spark' && (
        <div className="mt-3.5 grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-7 space-y-3">
            <div>
              <label
                htmlFor="spark-title"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Component Title
              </label>
              <input
                id="spark-title"
                type="text"
                value={node.data.title}
                onChange={(e) =>
                  onUpdateNode({
                    ...node,
                    data: { ...node.data, title: e.target.value },
                  })
                }
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#121521] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
            </div>

            <div>
              <label
                htmlFor="spark-goal"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Synthesis Intent & Goal
              </label>
              <textarea
                id="spark-goal"
                rows={3}
                value={node.data.goal}
                onChange={(e) =>
                  onUpdateNode({
                    ...node,
                    data: {
                      ...node.data,
                      goal: e.target.value,
                      recipeId: 'custom',
                    },
                  })
                }
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#121521] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Instant Preset Recipes
            </div>
            <div className="space-y-2">
              {PRESET_RECIPES.map((recipe) => {
                const active = node.data.recipeId === recipe.id;
                return (
                  <button
                    key={recipe.id}
                    type="button"
                    onClick={() => onApplyPreset(recipe.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors ${
                      active
                        ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#121521] text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25'
                    }`}
                  >
                    <div className="font-semibold">{recipe.name}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {recipe.shortDesc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SPLICE INSPECTOR */}
      {node.type === 'splice' && (
        <div className="mt-3.5 grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-5 space-y-3">
            <div>
              <label
                htmlFor="splice-flow"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Data Flow Strategy
              </label>
              <select
                id="splice-flow"
                value={node.data.dataFlow}
                onChange={(e) =>
                  onUpdateNode({
                    ...node,
                    data: { ...node.data, dataFlow: e.target.value as DataFlowMode },
                  })
                }
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#121521] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
              >
                <option value="reactive-local">Reactive Local</option>
                <option value="simulated-stream">Simulated Stream</option>
                <option value="persistent-storage">Persistent Storage</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="splice-rule"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Interactive Rule
              </label>
              <textarea
                id="splice-rule"
                rows={3}
                value={node.data.interactiveRule}
                onChange={(e) =>
                  onUpdateNode({
                    ...node,
                    data: { ...node.data, interactiveRule: e.target.value },
                  })
                }
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#121521] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
              />
            </div>
          </div>

          <div className="md:col-span-7">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Reactive State Variables
              </span>
              <button
                type="button"
                onClick={() => {
                  const nextVar: StateVarDefinition = {
                    id: `sv-${Date.now()}`,
                    key: `field${node.data.stateVars.length + 1}`,
                    type: 'string',
                    initialValue: 'active',
                  };
                  onUpdateNode({
                    ...node,
                    data: { ...node.data, stateVars: [...node.data.stateVars, nextVar] },
                  });
                }}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border border-slate-200 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200"
              >
                <Plus className="w-3 h-3" aria-hidden="true" />
                Add Var
              </button>
            </div>

            <div className="space-y-2">
              {node.data.stateVars.map((sv) => (
                <div key={sv.id} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    aria-label="Variable key"
                    value={sv.key}
                    onChange={(e) =>
                      onUpdateNode({
                        ...node,
                        data: {
                          ...node.data,
                          stateVars: node.data.stateVars.map((item) =>
                            item.id === sv.id ? { ...item, key: e.target.value } : item
                          ),
                        },
                      })
                    }
                    className="col-span-4 px-2 py-1 text-xs font-mono rounded border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#121521] text-slate-900 dark:text-slate-100"
                  />
                  <select
                    aria-label="Variable type"
                    value={sv.type}
                    onChange={(e) =>
                      onUpdateNode({
                        ...node,
                        data: {
                          ...node.data,
                          stateVars: node.data.stateVars.map((item) =>
                            item.id === sv.id
                              ? { ...item, type: e.target.value as StateVarDefinition['type'] }
                              : item
                          ),
                        },
                      })
                    }
                    className="col-span-3 px-2 py-1 text-xs rounded border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#121521] text-slate-900 dark:text-slate-100"
                  >
                    <option value="string">string</option>
                    <option value="number">number</option>
                    <option value="boolean">boolean</option>
                    <option value="array">array</option>
                  </select>
                  <input
                    type="text"
                    aria-label="Initial value"
                    value={sv.initialValue}
                    onChange={(e) =>
                      onUpdateNode({
                        ...node,
                        data: {
                          ...node.data,
                          stateVars: node.data.stateVars.map((item) =>
                            item.id === sv.id ? { ...item, initialValue: e.target.value } : item
                          ),
                        },
                      })
                    }
                    className="col-span-4 px-2 py-1 text-xs font-mono rounded border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#121521] text-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    aria-label={`Remove ${sv.key}`}
                    onClick={() =>
                      onUpdateNode({
                        ...node,
                        data: {
                          ...node.data,
                          stateVars: node.data.stateVars.filter((item) => item.id !== sv.id),
                        },
                      })
                    }
                    className="col-span-1 p-1 text-slate-400 hover:text-rose-500 flex justify-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* FLESH INSPECTOR */}
      {node.type === 'flesh' && (
        <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="flesh-layout"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              Layout Architecture
            </label>
            <select
              id="flesh-layout"
              value={node.data.layout}
              onChange={(e) =>
                onUpdateNode({
                  ...node,
                  data: { ...node.data, layout: e.target.value as FleshLayout },
                })
              }
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#121521] text-slate-900 dark:text-slate-100"
            >
              <option value="split-instrument">Split Instrument</option>
              <option value="bento-grid">Bento Grid</option>
              <option value="terminal-console">Terminal Console</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="flesh-accent"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              Accent Spectrum
            </label>
            <select
              id="flesh-accent"
              value={node.data.accent}
              onChange={(e) =>
                onUpdateNode({
                  ...node,
                  data: { ...node.data, accent: e.target.value as FleshAccent },
                })
              }
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#121521] text-slate-900 dark:text-slate-100"
            >
              <option value="bio-emerald">Bio-Emerald (#10B981)</option>
              <option value="spectral-violet">Spectral Violet (#8B5CF6)</option>
              <option value="amber-volt">Amber Volt (#F59E0B)</option>
              <option value="slate-minimal">Slate Minimal (#38BDF8)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="flesh-motion"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              Motion Profile
            </label>
            <select
              id="flesh-motion"
              value={node.data.motion}
              onChange={(e) =>
                onUpdateNode({
                  ...node,
                  data: { ...node.data, motion: e.target.value as FleshMotion },
                })
              }
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#121521] text-slate-900 dark:text-slate-100"
            >
              <option value="crisp">Crisp (150ms)</option>
              <option value="kinetic">Kinetic (300ms)</option>
              <option value="static">Static (No Motion)</option>
            </select>
          </div>

          <div className="sm:col-span-3 flex flex-wrap items-center gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={node.data.compactDensity}
                onChange={(e) =>
                  onUpdateNode({
                    ...node,
                    data: { ...node.data, compactDensity: e.target.checked },
                  })
                }
                className="rounded border-slate-300 dark:border-white/20 accent-emerald-500"
              />
              Compact Density
            </label>

            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={node.data.showGridBackdrop}
                onChange={(e) =>
                  onUpdateNode({
                    ...node,
                    data: { ...node.data, showGridBackdrop: e.target.checked },
                  })
                }
                className="rounded border-slate-300 dark:border-white/20 accent-emerald-500"
              />
              Schematic Grid Backdrop
            </label>
          </div>
        </div>
      )}

      {/* REANIMATE INSPECTOR */}
      {node.type === 'reanimate' && (
        <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="reanimate-target"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              Primary Export Target
            </label>
            <select
              id="reanimate-target"
              value={node.data.target}
              onChange={(e) =>
                onUpdateNode({
                  ...node,
                  data: { ...node.data, target: e.target.value as ReanimateTarget },
                })
              }
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#121521] text-slate-900 dark:text-slate-100"
            >
              <option value="html-tailwind">Interactive HTML + Tailwind</option>
              <option value="react-tsx">React 19 + TypeScript</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="reanimate-filename"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              Export Bundle Slug
            </label>
            <input
              id="reanimate-filename"
              type="text"
              value={node.data.exportFileName}
              onChange={(e) =>
                onUpdateNode({
                  ...node,
                  data: { ...node.data, exportFileName: e.target.value },
                })
              }
              className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#121521] text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="sm:col-span-2 flex flex-wrap items-center gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={node.data.includeSampleData}
                onChange={(e) =>
                  onUpdateNode({
                    ...node,
                    data: { ...node.data, includeSampleData: e.target.checked },
                  })
                }
                className="rounded border-slate-300 dark:border-white/20 accent-sky-500"
              />
              Include Seeded Interactive Data
            </label>

            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={node.data.strictA11y}
                onChange={(e) =>
                  onUpdateNode({
                    ...node,
                    data: { ...node.data, strictA11y: e.target.checked },
                  })
                }
                className="rounded border-slate-300 dark:border-white/20 accent-sky-500"
              />
              Enforce Focus &amp; ARIA Labels
            </label>
          </div>
        </div>
      )}
    </section>
  );
}
