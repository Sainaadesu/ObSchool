from typing import Annotated
from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict, Field

app = FastAPI(title='Хэвлэх үнийн сургалтын жишээ')


class QuoteInput(BaseModel):
    model_config = ConfigDict(extra='forbid')
    pages: Annotated[int, Field(strict=True, ge=1, le=100)]


class QuoteOutput(BaseModel):
    amount: int


def unit_price() -> int:
    return 100


@app.post('/quote', response_model=QuoteOutput)
def quote(body: QuoteInput, price: Annotated[int, Depends(unit_price)]):
    return {'amount': body.pages * price}


@app.get('/printers/{printer_id}')
def get_printer(printer_id: int):
    if printer_id != 1:
        raise HTTPException(status_code=404, detail='Принтер олдсонгүй')
    return {'id': 1, 'name': 'Сургалтын принтер'}
