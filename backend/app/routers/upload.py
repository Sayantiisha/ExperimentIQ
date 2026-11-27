
import io

import numpy as np
import pandas as pd

from fastapi import APIRouter, UploadFile, File, HTTPException


router = APIRouter(
    prefix="/data",
    tags=["Dataset Management"],
)


# ==========================================
# CSV UPLOAD AND VALIDATION
# ==========================================

@router.post("/upload")
async def upload_csv(file: UploadFile = File(...)):

    # Validate file extension
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail="Only CSV files are supported.",
        )

    try:
        content = await file.read()

        if not content:
            raise ValueError("Uploaded file is empty.")

        # Limit uploads to 10 MB
        if len(content) > 10 * 1024 * 1024:
            raise ValueError("File size exceeds the 10 MB limit.")

        df = pd.read_csv(io.BytesIO(content))

        if df.empty:
            raise ValueError("CSV contains no data rows.")

        if len(df.columns) == 0:
            raise ValueError("CSV contains no columns.")

        if not df.columns.is_unique:
            raise ValueError("CSV contains duplicate column names.")

        if any(not str(col).strip() for col in df.columns):
            raise ValueError("CSV contains empty column names.")

        # Missing-value summary
        missing_values = df.isnull().sum().to_dict()

        # Numeric column summary
        numeric_columns = df.select_dtypes(
            include=np.number
        ).columns.tolist()

        # Dataset information
        return {
            "status": "success",
            "message": "CSV uploaded and validated successfully.",
            "filename": file.filename,
            "rows": int(df.shape[0]),
            "columns": int(df.shape[1]),
            "column_names": df.columns.tolist(),
            "numeric_columns": numeric_columns,
            "missing_values": {
                str(key): int(value)
                for key, value in missing_values.items()
            },
            "preview": df.head(5).replace(
                {np.nan: None}
            ).to_dict(orient="records"),
        }

    except HTTPException:
        raise

    except (ValueError, pd.errors.ParserError, UnicodeDecodeError) as error:
        raise HTTPException(
            status_code=400,
            detail=f"CSV validation failed: {str(error)}",
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Upload failed: {str(error)}",
        )

    finally:
        await file.close()
