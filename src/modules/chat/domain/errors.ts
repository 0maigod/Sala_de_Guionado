export class ChatError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = 'ChatError';
  }
}

export class ChatTurnCancellationError extends ChatError {
  constructor(message = 'Turn cancelled by user') {
    super(message, 'TURN_CANCELLED');
  }
}

export class ChatIntentClassificationError extends ChatError {
  constructor(message = 'Failed to classify chat intent') {
    super(message, 'INTENT_CLASSIFICATION_FAILED');
  }
}
