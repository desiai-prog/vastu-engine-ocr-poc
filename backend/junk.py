import os
os.environ["PADDLE_PDX_DISABLE_MODEL_SOURCE_CHECK"] = "True"
from paddleocr import PaddleOCR
# Load once
#ocr = PaddleOCR(use_angle_cls=True, lang='en')
#ocr = PaddleOCR(use_angle_cls=False, lang='en', det_db_box_thresh=0.5, det_db_unclip_ratio=1.5)
#def process_image(img):
    # Reuse the same ocr object
 #   print ("=========================================")
  #  result = ocr.ocr(img, cls=True)
   # return result

from paddleocr import PaddleOCR
ocr = None
def process_image(img_path):
    global ocr
    if ocr is None:
        ocr = PaddleOCR(
        use_angle_cls=True,
        lang='en',
        enable_mkldnn=False,
        )
    result = ocr.predict(img_path)
    return result

if __name__ == '__main__':
    result = process_image("test.jpg")
    for line in result[0]:
        print(line[1][:1], f"({line[1][1]:.2f})")
