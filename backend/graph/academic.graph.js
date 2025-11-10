// src/graph/academic.graph.js
import { StateGraph } from "@langchain/langgraph";
import { StateSchema } from "./academic.state.js";
import { roleCheckNode, agentNode, toolNode, formatNode } from "./acadamic.nodes.js";

export const graph = new StateGraph(StateSchema)
  .addNode("roleCheck", roleCheckNode)
  .addNode("agent", agentNode)
  .addNode("tool", toolNode)
  .addNode("format", formatNode)
  .addEdge("__start__", "roleCheck")
  .addConditionalEdges("roleCheck", (s) => (s.validRole ? "agent" : "__end__"))
  .addEdge("agent", "tool")
  .addEdge("tool", "format")
  .addEdge("format", "__end__")
  .compile();
