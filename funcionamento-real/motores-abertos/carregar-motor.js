// K-ONECTOR:motor:k-or — carrega o motor aberto da dona sob demanda (pesos no aparelho)
export const MOTOR={"ia": "K-O.R", "key": "k-or", "motor": "MediaPipe Vision + Tesseract.js", "licenca": "Apache-2.0", "fonte": "google-ai-edge/mediapipe + naptha/tesseract.js", "uso": "olhos/cameras/scanner/OCR", "repo_dona": "kor", "regra": "arquivo do motor SO na dona; outras IAs so comando/link K-ONECTOR, sem duplicar arquivo inteiro", "pesos": "pesos grandes baixam uma vez no aparelho dele, nao pesam no repo"};
export async function carregarMotor(){return MOTOR}
