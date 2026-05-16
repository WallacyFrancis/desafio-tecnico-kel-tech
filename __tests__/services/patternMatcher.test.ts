/** @jest-environment node */

const mockChatCompletionsCreate = jest.fn();

jest.mock('openai', () => ({
  __esModule: true,
  default: jest.fn().mockImplementation(() => ({
    chat: {
      completions: {
        create: mockChatCompletionsCreate,
      },
    },
  })),
}));

const FIXTURE_OCR_TEXT =
  'Cliente CPF 123.456.789-00. Emissão 15/03/2024. Vencimento 20/04/2024. Total R$ 1.250,50.';

const EXPECTED_REGEX_PATTERNS = {
  cpfs: ['123.456.789-00'],
  dates: ['15/03/2024', '20/04/2024'],
  amounts: ['R$ 1.250,50'],
};

/**
 * Recarrega o módulo após `jest.resetModules()` para limpar o singleton do cliente OpenAI.
 */
async function loadFindPatterns() {
  const module = await import('@/src/services/patternMatcher');
  return module.findPatterns;
}

describe('findPatterns', () => {
  const originalApiKey = process.env.OPENAI_API_KEY;

  beforeEach(() => {
    jest.resetModules();
    mockChatCompletionsCreate.mockReset();
    process.env.OPENAI_API_KEY = 'sk-test-key';
  });

  afterEach(() => {
    if (originalApiKey === undefined) {
      delete process.env.OPENAI_API_KEY;
    } else {
      process.env.OPENAI_API_KEY = originalApiKey;
    }
  });

  it('retorna arrays vazios para texto em branco sem chamar a OpenAI', async () => {
    const findPatterns = await loadFindPatterns();
    const result = await findPatterns('   \n\t  ');

    expect(result).toEqual({
      cpfs: [],
      dates: [],
      amounts: [],
    });
    expect(mockChatCompletionsCreate).not.toHaveBeenCalled();
  });

  it('normaliza monetaryValues da OpenAI para amounts no contrato canônico', async () => {
    mockChatCompletionsCreate.mockResolvedValue({
      choices: [
        {
          message: {
            content: JSON.stringify({
              cpfs: ['999.888.777-66'],
              dates: ['01/01/2025'],
              monetaryValues: ['R$ 99,00'],
            }),
          },
        },
      ],
    });

    const findPatterns = await loadFindPatterns();
    const result = await findPatterns(FIXTURE_OCR_TEXT);

    expect(result).toEqual({
      cpfs: ['999.888.777-66'],
      dates: ['01/01/2025'],
      amounts: ['R$ 99,00'],
    });
    expect(mockChatCompletionsCreate).toHaveBeenCalledTimes(1);
    expect(mockChatCompletionsCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        model: 'gpt-4o-mini',
        response_format: expect.objectContaining({
          type: 'json_schema',
        }),
      }),
    );
  });

  it('usa fallback regex quando a chamada OpenAI falha', async () => {
    mockChatCompletionsCreate.mockRejectedValue(new Error('Request timeout'));

    const findPatterns = await loadFindPatterns();
    const result = await findPatterns(FIXTURE_OCR_TEXT);

    expect(result).toEqual(EXPECTED_REGEX_PATTERNS);
    expect(mockChatCompletionsCreate).toHaveBeenCalledTimes(1);
  });

  it('usa fallback regex quando OPENAI_API_KEY está ausente', async () => {
    delete process.env.OPENAI_API_KEY;

    const findPatterns = await loadFindPatterns();
    const result = await findPatterns(FIXTURE_OCR_TEXT);

    expect(result).toEqual(EXPECTED_REGEX_PATTERNS);
    expect(mockChatCompletionsCreate).not.toHaveBeenCalled();
  });
});
