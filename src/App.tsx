import { GameBoard } from './components/GameBoard'
import { SetupScreen } from './components/SetupScreen'
import { RulesModal } from './components/RulesModal'
import { useGame } from './state/GameContext'

function App() {
  const { state, dispatch } = useGame()

  return (
    <>
      {state.phase === 'setup' ? (
        <SetupScreen onStart={(config) => dispatch({ type: 'NEW_GAME', config })} />
      ) : (
        <GameBoard />
      )}
      <RulesModal />
    </>
  )
}

export default App
