const Alexa = require('ask-sdk-core');

const START_DATE = '2026-11-07';

function calcolaGiorni() {
  const oggiRoma = new Date().toLocaleDateString('en-CA', {
    timeZone: 'Europe/Rome',
  });
  const start = new Date(`${START_DATE}T00:00:00Z`);
  const today = new Date(`${oggiRoma}T00:00:00Z`);
  const diffMs = today - start;
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

const proseccoDocument = {
  type: 'APL',
  version: '2023.3',
  theme: 'dark',
  mainTemplate: {
    parameters: ['payload'],
    items: [
      {
        type: 'Pager',
        id: 'slideshow',
        width: '100vw',
        height: '100vh',
        navigation: 'normal',
        onMount: [
          {
            type: 'AutoPage',
            componentId: 'slideshow',
            duration: 10000,
          },
        ],
        items: [
          {
            type: 'Container',
            width: '100vw',
            height: '100vh',
            backgroundColor: '#141E30',
            alignItems: 'center',
            justifyContent: 'center',
            items: [
              {
                type: 'Text',
                text: '${payload.data.giorni}',
                fontSize: '140dp',
                fontWeight: 'bold',
                color: '#F5D061',
                textAlign: 'center',
              },
              {
                type: 'Text',
                text: 'giorni senza aprire un prosecco',
                fontSize: '34dp',
                fontWeight: 'bold',
                color: '#FFFFFF',
                textAlign: 'center',
                paddingTop: '10dp',
              },
              {
                type: 'Text',
                text: 'in questa casa',
                fontSize: '30dp',
                color: '#E0E6ED',
                textAlign: 'center',
              },
              {
                type: 'Text',
                text: 'DAL 07 / 11 / 2026',
                fontSize: '18dp',
                color: '#9AA5B1',
                paddingTop: '30dp',
              },
            ],
          },
          {
            type: 'Image',
            source: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1280&q=80',
            width: '100vw',
            height: '100vh',
            scale: 'best-fill',
          },
          {
            type: 'Image',
            source: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1280&q=80',
            width: '100vw',
            height: '100vh',
            scale: 'best-fill',
          },
          {
            type: 'Image',
            source: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1280&q=80',
            width: '100vw',
            height: '100vh',
            scale: 'best-fill',
          },
        ],
      },
    ],
  },
};

function supportsAPL(handlerInput) {
  const supportedInterfaces = Alexa.getSupportedInterfaces(handlerInput.requestEnvelope);
  return supportedInterfaces && supportedInterfaces['Alexa.Presentation.APL'];
}

const LaunchRequestHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'LaunchRequest';
  },
  handle(handlerInput) {
    const giorni = calcolaGiorni();
    const speakOutput = `Sono passati ${giorni} giorni senza aprire un prosecco in questa casa.`;

    if (supportsAPL(handlerInput)) {
      handlerInput.responseBuilder.addDirective({
        type: 'Alexa.Presentation.APL.RenderDocument',
        token: 'proseccoToken',
        document: proseccoDocument,
        datasources: {
          data: {
            giorni: String(giorni),
          },
        },
      });
    }

    return handlerInput.responseBuilder
      .speak(speakOutput)
      .withShouldEndSession(false)
      .getResponse();
  },
};

const CancelAndStopIntentHandler = {
  canHandle(handlerInput) {
    return (
      Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest' &&
      (Alexa.getIntentName(handlerInput.requestEnvelope) === 'AMAZON.CancelIntent' ||
        Alexa.getIntentName(handlerInput.requestEnvelope) === 'AMAZON.StopIntent')
    );
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder
      .speak('A presto!')
      .withShouldEndSession(true)
      .getResponse();
  },
};

const ErrorHandler = {
  canHandle() {
    return true;
  },
  handle(handlerInput, error) {
    console.error(error);
    return handlerInput.responseBuilder
      .speak('Si è verificato un errore nel caricare il contatore.')
      .getResponse();
  },
};

const skill = Alexa.SkillBuilders.custom()
  .addRequestHandlers(LaunchRequestHandler, CancelAndStopIntentHandler)
  .addErrorHandlers(ErrorHandler)
  .create();

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(200).send('Alexa Prosecco endpoint attivo');
  }
  try {
    const response = await skill.invoke(req.body);
    return res.status(200).json(response);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
};
