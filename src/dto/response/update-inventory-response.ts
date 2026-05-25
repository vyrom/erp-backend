import { InventoryItemResponse } from './inventory-item.response';
import { SaveAction } from '../command/save-action.enum';

export class UpdateInventoryItemResponse {
  item: InventoryItemResponse;
  saveAction: SaveAction;
  message: string;
  redirectUrl: string;

  static fromAction(
    item: InventoryItemResponse,
    saveAction: SaveAction,
  ): UpdateInventoryItemResponse {
    const response = new UpdateInventoryItemResponse();
    response.item = item;
    response.saveAction = saveAction;

    switch (saveAction) {
      case SaveAction.SAVE_AND_EDIT:
        response.message = 'Item saved successfully. You can continue editing.';
        response.redirectUrl = `/inventory/${item.id}/edit`;
        break;
      case SaveAction.SAVE_AND_PREVIEW:
        response.message = 'Item saved successfully. Showing preview.';
        response.redirectUrl = `/inventory/${item.id}`;
        break;
      case SaveAction.SAVE_AND_BACK:
        response.message = 'Item saved successfully. Redirecting to list.';
        response.redirectUrl = '/inventory';
        break;
      default:
        response.message = 'Item saved successfully.';
        response.redirectUrl = `/inventory/${item.id}/edit`;
    }

    return response;
  }
}
