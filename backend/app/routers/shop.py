"""Магазин: покупка улучшений и расходников."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import get_current_user
from ..models import User
from ..schemas import PurchaseIn, PurchaseOut
from ..services.progress import purchase_item

router = APIRouter()


@router.post("/purchase", response_model=PurchaseOut)
def purchase(
    payload: PurchaseIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PurchaseOut:
    return purchase_item(db, user, payload.item_id)
