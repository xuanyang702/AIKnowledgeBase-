#!/usr/bin/env python3
"""一次加载本地BGE模型，将标准输入中的文本数组编码为向量数组。"""

import json
import os
import sys


def main():
    from sentence_transformers import SentenceTransformer

    model_path = os.environ.get(
        "BGE_MODEL", "BAAI/bge-large-zh-v1.5"
    )
    batch_size = int(os.environ.get("BGE_BATCH_SIZE", "16"))
    model = SentenceTransformer(model_path)

    if "--server" in sys.argv:
        for line in sys.stdin:
            request = json.loads(line)
            text = str(request.get("text") or "")
            vector = model.encode(
                [text],
                batch_size=1,
                normalize_embeddings=True,
                show_progress_bar=False,
            )[0].tolist()
            if len(vector) != int(os.environ.get("BGE_EMBEDDING_DIMENSION", "1024")):
                raise ValueError("常驻模型输出维度与配置不一致")
            print(json.dumps({"id": request.get("id"), "vector": vector}, ensure_ascii=False), flush=True)
        return

    texts = json.loads(sys.stdin.read() or "[]")
    if not isinstance(texts, list):
        raise ValueError("批量向量输入必须是文本数组")

    vectors = model.encode(
        [str(text or "") for text in texts],
        batch_size=batch_size,
        normalize_embeddings=True,
        show_progress_bar=False,
    ).tolist()

    expected_dimension = int(os.environ.get("BGE_EMBEDDING_DIMENSION", "1024"))
    if any(len(vector) != expected_dimension for vector in vectors):
        actual_dimension = len(vectors[0]) if vectors else 0
        raise ValueError(
            f"本地模型输出维度无效：{actual_dimension}，应为 {expected_dimension}"
        )

    json.dump(vectors, sys.stdout, ensure_ascii=False)


if __name__ == "__main__":
    main()
