export interface IGameService {
  getGameState: () => Promise<IGameState>;
  placeBet: (amount: number) => Promise<ITransactionResult>;
}

export interface IGameState {
  gameId: string;
  status: "ready" | "in-progress" | "closed";
}

export interface ITransactionResult {
  transactionId: string;
}

export const MockGameService: IGameService = {
  getGameState: (): Promise<IGameState> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          gameId: `MOCK-${Date.now()}`,
          status: "ready",
        });
      }, 300);
    });
  },

  placeBet: (): Promise<ITransactionResult> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          transactionId: `TXN-MOCK-${Date.now()}`,
        });
      }, 500);
    });
  },
};
